"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  addDoc,
  collection,
  doc,
  increment,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { getBlob, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase/client";
import { useStudio } from "@/components/studio/auth";
import { Card, ErrorNote, Field, PageHead, Pill, useAction, useCollection } from "@/components/studio/ui";
import { BABA_IDENTITY, coreById } from "@/lib/comics/canon";
import { hasAny, isFounder } from "@/lib/comics/workflow";

type Perm = "not_granted" | "granted" | "withdrawn";
type CharDoc = {
  characterId: string;
  name: string;
  nickname?: string;
  canonicalAge: number;
  gender?: string;
  role?: string;
  roleMs?: string;
  relationship?: string;
  isCore: boolean;
  approvalStatus: string;
  visualApprovalStatus?: string;
  fictionalBiography?: string | null;
  physical?: Record<string, string | null>;
  personality?: Record<string, string | string[] | null>;
  masterPrompt?: string;
  negativePrompt?: string | null;
  approvedReferenceIds?: string[];
  version?: number;
  governance?: Record<string, Perm | string>;
};
type RefDoc = { characterId: string; path: string; view: string; note?: string; uploadedBy: string; consent?: Record<string, Perm> };

const PHYSICAL = [
  ["faceShape", "Bentuk wajah"],
  ["eyeShape", "Bentuk mata"],
  ["skinTone", "Warna kulit"],
  ["facialCharacteristics", "Ciri wajah"],
  ["bodyProportions", "Proporsi badan"],
  ["heightReference", "Rujukan ketinggian relatif"],
  ["distinguishingFeatures", "Ciri khas"],
] as const;
const PERSONALITY_TEXT = [
  ["speechStyle", "Gaya pertuturan"],
  ["emotionalResponses", "Respons emosi"],
  ["goals", "Matlamat watak"],
  ["developmentArc", "Arka perkembangan"],
] as const;
const PERSONALITY_LIST = [
  ["traits", "Sifat"],
  ["strengths", "Kekuatan"],
  ["weaknesses", "Kelemahan"],
  ["interests", "Minat"],
  ["hobbies", "Hobi"],
] as const;
const VIEWS = ["front", "side", "back", "three_quarter", "full_body", "face_closeup", "expression", "outfit", "turnaround", "family_lineup", "identity"];
const GOV = [
  ["imagePermission", "Kebenaran gambar"],
  ["commercialUsePermission", "Kebenaran penggunaan komersial"],
  ["aiProcessingConsent", "Persetujuan pemprosesan AI"],
  ["publicationPermission", "Kebenaran penerbitan watak"],
] as const;

export default function CharacterEditor() {
  const { id } = useParams<{ id: string }>();
  const { user, claims } = useStudio();
  const founder = isFounder(claims) || claims.superAdmin === true;
  const canEdit = founder || hasAny(claims, ["comicDirector", "characterDesigner", "comicWriter"]);
  const [c, setC] = useState<CharDoc | null>(null);
  const [draft, setDraft] = useState<CharDoc | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const save = useAction();
  const [refs] = useCollection<RefDoc>("characterReferences", where("characterId", "==", id));
  const canSeeRefs = founder || hasAny(claims, ["comicDirector", "characterDesigner"]);

  useEffect(
    () =>
      onSnapshot(
        doc(db(), "comicCharacters", id),
        (s) => {
          const d = s.exists() ? (s.data() as CharDoc) : null;
          setC(d);
          setDraft((prev) => prev ?? d);
        },
        (e) => setLoadErr(e.message),
      ),
    [id],
  );

  if (loadErr) return <ErrorNote error={loadErr} />;
  if (!c || !draft) return <p className="text-muted">Memuatkan…</p>;
  const canon = coreById(id);

  const set = (path: string, value: unknown) =>
    setDraft((d) => {
      const next = structuredClone(d!) as Record<string, unknown>;
      const [a, b] = path.split(".");
      if (b) next[a] = { ...((next[a] as object) ?? {}), [b]: value };
      else next[a] = value;
      return next as CharDoc;
    });

  async function onSave() {
    const payload: Record<string, unknown> = {
      nickname: draft!.nickname ?? null,
      role: draft!.role ?? null,
      roleMs: draft!.roleMs ?? null,
      fictionalBiography: draft!.fictionalBiography ?? null,
      physical: draft!.physical ?? {},
      personality: draft!.personality ?? {},
      masterPrompt: draft!.masterPrompt ?? null,
      negativePrompt: draft!.negativePrompt ?? null,
      version: increment(1),
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    };
    if (founder) {
      payload.canonicalAge = Number(draft!.canonicalAge);
      payload.governance = draft!.governance ?? {};
    }
    await save.run(async () => {
      const b = writeBatch(db());
      b.update(doc(db(), "comicCharacters", id), payload);
      b.set(doc(collection(db(), "characterVersions")), {
        characterId: id,
        version: (c!.version ?? 1) + 1,
        snapshot: { ...draft, approvedReferenceIds: c!.approvedReferenceIds ?? [] },
        by: user.uid,
        createdAt: serverTimestamp(),
      });
      await b.commit();
    });
  }

  async function decideVisual(status: "approved" | "pending_reference_approval") {
    await save.run(async () => {
      const b = writeBatch(db());
      b.update(doc(db(), "comicCharacters", id), { visualApprovalStatus: status, updatedAt: serverTimestamp() });
      b.set(doc(collection(db(), "characterApprovals")), {
        characterId: id,
        decision: status === "approved" ? "visual_approved" : "visual_reopened",
        referenceIds: c!.approvedReferenceIds ?? [],
        by: user.uid,
        at: serverTimestamp(),
      });
      await b.commit();
    });
  }

  const ageChanged = canon && Number(draft.canonicalAge) !== canon.canonicalAge;

  return (
    <div className="space-y-8">
      <Link href="/admin/comic-studio/characters" className="text-sm text-muted hover:text-fg">← Character Bible</Link>
      <PageHead eyebrow={`Character ID: ${id} · v${c.version ?? 1}`} title={`${c.nickname ?? c.name} — ${c.name}`} lead={c.relationship}>
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={c.visualApprovalStatus === "approved" ? "ok" : "warn"}>
            {c.visualApprovalStatus === "approved" ? "Visual diluluskan" : "Menunggu kelulusan rujukan"}
          </Pill>
          {founder &&
            (c.visualApprovalStatus === "approved" ? (
              <button className="btn-sm" disabled={save.busy} onClick={() => decideVisual("pending_reference_approval")}>Buka semula</button>
            ) : (
              <button
                className="btn-sm"
                disabled={save.busy || !(c.approvedReferenceIds?.length)}
                title={c.approvedReferenceIds?.length ? "" : "Luluskan sekurang-kurangnya satu gambar rujukan dahulu"}
                onClick={() => decideVisual("approved")}
              >
                Luluskan visual watak
              </button>
            ))}
        </div>
      </PageHead>
      <ErrorNote error={save.error} />

      <Card>
        <h2 className="font-serif text-2xl">Maklumat asas</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Nama">
            <input className="input" value={c.name} disabled />
          </Field>
          <Field label="Nama panggilan">
            <input className="input" disabled={!canEdit} value={draft.nickname ?? ""} onChange={(e) => set("nickname", e.target.value)} />
          </Field>
          <Field label="Umur kanon" hint={founder ? "Perubahan umur asas memerlukan kelulusan pengasas (anda)." : "Hanya pengasas boleh menukar umur kanon."}>
            <input type="number" min={0} className="input" disabled={!founder} value={draft.canonicalAge} onChange={(e) => set("canonicalAge", e.target.value)} />
          </Field>
          <Field label="Peranan">
            <input className="input" disabled={!canEdit} value={draft.roleMs ?? ""} onChange={(e) => set("roleMs", e.target.value)} />
          </Field>
        </div>
        {ageChanged && <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">Amaran: umur kanon dalam master prompt ialah {canon!.canonicalAge} tahun.</p>}
        <Field label="Biografi fiksyen" hint="Fiksyen sahaja — jangan masukkan maklumat sebenar keluarga (alamat, sekolah, tarikh lahir, kesihatan).">
          <textarea rows={4} className="input mt-4" disabled={!canEdit} value={draft.fictionalBiography ?? ""} onChange={(e) => set("fictionalBiography", e.target.value)} />
        </Field>
      </Card>

      {id === "baba" && (
        <Card className="border-gold/50">
          <h2 className="font-serif text-2xl">Identiti visual wajib Baba</h2>
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <li>Tutup kepala: <b>Songkok hitam</b> (tetap)</li>
            <li>Pakaian: <b>Baju batik Malaysia premium, lengan panjang</b> (tetap)</li>
            <li>Boleh berubah: corak, motif, warna, kombinasi, tekstur fabrik</li>
            <li>Terlarang: {[...BABA_IDENTITY.prohibitedHeadwear.slice(0, 3), ...BABA_IDENTITY.prohibitedOutfits.slice(0, 5)].join(", ")}</li>
          </ul>
          <Link href="/admin/comic-studio/batik" className="btn-sm mt-4">Urus Koleksi Batik Baba →</Link>
        </Card>
      )}

      <Card>
        <h2 className="font-serif text-2xl">Ciri fizikal</h2>
        <p className="mt-1 text-sm text-muted">Diisi oleh pengasas berdasarkan gambar rujukan yang diluluskan. Kosong bermaksud belum disahkan.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {PHYSICAL.map(([k, label]) => (
            <Field key={k} label={label}>
              <input className="input" disabled={!canEdit} value={(draft.physical?.[k] as string) ?? ""} onChange={(e) => set(`physical.${k}`, e.target.value || null)} />
            </Field>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="font-serif text-2xl">Personaliti (fiksyen)</h2>
        <p className="mt-1 text-sm text-muted">Cadangan watak fiksyen — bukan dakwaan tentang sifat sebenar ahli keluarga. Senarai dipisahkan dengan koma.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {PERSONALITY_LIST.map(([k, label]) => (
            <Field key={k} label={label}>
              <input
                className="input"
                disabled={!canEdit}
                value={((draft.personality?.[k] as string[]) ?? []).join(", ")}
                onChange={(e) => set(`personality.${k}`, e.target.value.split(",").map((x) => x.trim()).filter(Boolean))}
              />
            </Field>
          ))}
          {PERSONALITY_TEXT.map(([k, label]) => (
            <Field key={k} label={label}>
              <input className="input" disabled={!canEdit} value={(draft.personality?.[k] as string) ?? ""} onChange={(e) => set(`personality.${k}`, e.target.value || null)} />
            </Field>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="font-serif text-2xl">Penjanaan AI</h2>
        <div className="mt-5 grid gap-4">
          <Field label="Master character prompt" hint={id === "baba" ? "Mesti mengekalkan songkok hitam dan batik Malaysia premium." : undefined}>
            <textarea rows={4} className="input font-mono text-xs" disabled={!canEdit} value={draft.masterPrompt ?? ""} onChange={(e) => set("masterPrompt", e.target.value)} />
          </Field>
          <Field label="Negative prompt">
            <textarea rows={2} className="input font-mono text-xs" disabled={!canEdit} value={draft.negativePrompt ?? ""} onChange={(e) => set("negativePrompt", e.target.value || null)} />
          </Field>
        </div>
      </Card>

      {founder && (
        <Card>
          <h2 className="font-serif text-2xl">Tadbir urus & privasi</h2>
          <p className="mt-1 text-sm text-muted">Pertimbangkan kepentingan dan privasi anak-anak. Kebenaran boleh ditarik balik pada bila-bila masa.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {GOV.map(([k, label]) => (
              <Field key={k} label={label}>
                <select className="input" value={(draft.governance?.[k] as string) ?? "not_granted"} onChange={(e) => set(`governance.${k}`, e.target.value)}>
                  <option value="not_granted">Belum diberi</option>
                  <option value="granted">Diberi</option>
                  <option value="withdrawn">Ditarik balik</option>
                </select>
              </Field>
            ))}
          </div>
        </Card>
      )}

      {canEdit && (
        <div className="sticky bottom-4 flex justify-end">
          <button className="btn-primary shadow-lg" disabled={save.busy} onClick={onSave}>{save.busy ? "Menyimpan…" : "Simpan versi baharu"}</button>
        </div>
      )}

      {canSeeRefs && <References id={id} refs={refs ?? []} approved={c.approvedReferenceIds ?? []} founder={founder} uid={user.uid} aiConsent={c.governance?.imagePermission === "granted"} />}
    </div>
  );
}

function References({ id, refs, approved, founder, uid, aiConsent }: { id: string; refs: (RefDoc & { id: string })[]; approved: string[]; founder: boolean; uid: string; aiConsent: boolean }) {
  const act = useAction();
  const [view, setView] = useState("front");
  return (
    <Card>
      <h2 className="font-serif text-2xl">Perpustakaan rujukan (peribadi)</h2>
      <p className="mt-1 text-sm text-muted">
        Disimpan dalam Cloud Storage peribadi (<code>private/comics/characters/{id}/</code>). Tiada URL awam kekal. Hanya pengasas boleh memuat naik.
      </p>
      <ErrorNote error={act.error} />
      {founder && (
        <form
          className="mt-5 flex flex-wrap items-end gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const file = (form.elements.namedItem("file") as HTMLInputElement).files?.[0];
            if (!file) return;
            const ok = await act.run(async () => {
              const path = `private/comics/characters/${id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
              await uploadBytes(ref(storage(), path), file, { contentType: file.type });
              await addDoc(collection(db(), "characterReferences"), {
                characterId: id,
                path,
                view,
                uploadedBy: uid,
                consent: { imagePermission: aiConsent ? "granted" : "not_granted", aiProcessing: "not_granted" },
                createdAt: serverTimestamp(),
              });
            });
            if (ok) form.reset();
          }}
        >
          <Field label="Pandangan">
            <select className="input" value={view} onChange={(e) => setView(e.target.value)}>
              {VIEWS.map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>
          <Field label="Gambar">
            <input name="file" type="file" accept="image/*" required className="input" />
          </Field>
          <button className="btn-sm" disabled={act.busy}>{act.busy ? "Memuat naik…" : "Muat naik"}</button>
        </form>
      )}
      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {refs.map((r) => (
          <RefTile key={r.id} r={r} approved={approved.includes(r.id)} founder={founder} id={id} act={act} />
        ))}
        {refs.length === 0 && <li className="text-sm text-muted">Belum ada gambar rujukan.</li>}
      </ul>
    </Card>
  );
}

function RefTile({ r, approved, founder, id, act }: { r: RefDoc & { id: string }; approved: boolean; founder: boolean; id: string; act: ReturnType<typeof useAction> }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let revoke: string | null = null;
    getBlob(ref(storage(), r.path))
      .then((b) => setUrl((revoke = URL.createObjectURL(b))))
      .catch(() => setUrl(null));
    return () => {
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [r.path]);
  return (
    <li className="overflow-hidden rounded-xl border border-line">
      <div className="aspect-square bg-bg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url && <img src={url} alt={`${id} ${r.view}`} className="h-full w-full object-cover" />}
      </div>
      <div className="flex items-center justify-between gap-2 p-3 text-xs">
        <span>{r.view}</span>
        {approved ? <Pill tone="ok">Diluluskan</Pill> : <Pill>Draf</Pill>}
      </div>
      {founder && (
        <div className="flex gap-2 px-3 pb-3">
          <button
            className="btn-sm"
            disabled={act.busy}
            onClick={() =>
              act.run(() =>
                updateDoc(doc(db(), "comicCharacters", id), {
                  approvedReferenceIds: approved ? arrayRemove(r.id) : arrayUnion(r.id),
                  updatedAt: serverTimestamp(),
                }),
              )
            }
          >
            {approved ? "Tarik balik" : "Luluskan rujukan"}
          </button>
        </div>
      )}
    </li>
  );
}
