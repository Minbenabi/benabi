"use client";

import { useState } from "react";
import { addDoc, collection, doc, orderBy, serverTimestamp, writeBatch } from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase/client";
import { useStudio } from "@/components/studio/auth";
import { Card, Empty, ErrorNote, Field, PageHead, Pill, useAction, useCollection } from "@/components/studio/ui";
import { BATIK_ACCENTS, BATIK_COLOURS, BATIK_MOTIFS, BABA_IDENTITY } from "@/lib/comics/canon";
import { checkSceneWardrobe, validateBabaOutfit, type BabaOutfit, type PanelRecord } from "@/lib/comics/consistency";
import { hasAny } from "@/lib/comics/workflow";

type Batik = {
  name: string;
  motif: string;
  primaryColour: string;
  secondaryColour?: string;
  accent?: string;
  fabricTexture?: string;
  referencePath?: string | null;
  licenceStatus: "original" | "licensed" | "pending" | "unknown";
  approvalStatus: "draft" | "approved" | "rejected";
  notes?: string;
};

const LICENCE: Record<Batik["licenceStatus"], string> = {
  original: "Reka bentuk asli BENABI",
  licensed: "Berlesen",
  pending: "Lesen dalam proses",
  unknown: "Belum disahkan",
};

export default function BatikPage() {
  const { user, claims } = useStudio();
  const canEdit = hasAny(claims, ["comicDirector", "characterDesigner"]);
  const canApprove = hasAny(claims, ["comicDirector"]);
  const [designs, e1] = useCollection<Batik>("batikDesigns", orderBy("createdAt", "desc"));
  const [outfits, e2] = useCollection<BabaOutfit>("approvedBabaOutfits");
  const act = useAction();

  async function approve(id: string, b: Batik, status: Batik["approvalStatus"]) {
    // Approving a design creates/updates Baba's outfit record with the fixed signature identity.
    if (status === "approved" && b.licenceStatus !== "original" && b.licenceStatus !== "licensed") {
      act.run(async () => {
        throw new Error("Corak hanya boleh diluluskan jika asli atau mempunyai lesen penggunaan.");
      });
      return;
    }
    await act.run(async () => {
      const batch = writeBatch(db());
      batch.update(doc(db(), "batikDesigns", id), { approvalStatus: status, decidedBy: user.uid, decidedAt: serverTimestamp() });
      const outfit: Omit<BabaOutfit, "outfitId"> & { outfitId: string; updatedAt: unknown } = {
        outfitId: `baba-${id}`,
        headwear: BABA_IDENTITY.headwear,
        garment: BABA_IDENTITY.garment,
        cut: BABA_IDENTITY.defaultCut,
        batikDesignId: id,
        motif: b.motif,
        primaryColour: b.primaryColour,
        secondaryColour: b.secondaryColour ?? "",
        accent: b.accent ?? "",
        fabricTexture: b.fabricTexture ?? "",
        approvalStatus: status,
        updatedAt: serverTimestamp(),
      };
      const issues = validateBabaOutfit(outfit);
      if (issues.length) throw new Error(issues.map((i) => i.message).join(" "));
      batch.set(doc(db(), "approvedBabaOutfits", `baba-${id}`), outfit);
      await batch.commit();
    });
  }

  return (
    <div className="space-y-8">
      <PageHead
        eyebrow="Baba Batik Collection"
        title="Koleksi Batik Baba"
        lead="Baba sentiasa memakai songkok hitam dan baju batik Malaysia premium berlengan panjang. Hanya corak, motif, warna dan tekstur boleh berubah."
      />
      <ErrorNote error={e1 || e2 || act.error} />

      {canEdit && <NewDesign uid={user.uid} />}

      <section>
        <h2 className="font-serif text-2xl">Reka bentuk</h2>
        {designs?.length === 0 && <div className="mt-4"><Empty>Belum ada reka bentuk batik.</Empty></div>}
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {designs?.map((b) => (
            <li key={b.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted">Batik ID: {b.id}</p>
                    <p className="font-serif text-2xl">{b.name}</p>
                  </div>
                  <Pill tone={b.approvalStatus === "approved" ? "ok" : b.approvalStatus === "rejected" ? "bad" : "warn"}>{b.approvalStatus}</Pill>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted">Motif</dt><dd>{b.motif}</dd>
                  <dt className="text-muted">Warna utama</dt><dd>{b.primaryColour}</dd>
                  <dt className="text-muted">Warna kedua</dt><dd>{b.secondaryColour || "—"}</dd>
                  <dt className="text-muted">Aksen</dt><dd>{b.accent || "—"}</dd>
                  <dt className="text-muted">Tekstur</dt><dd>{b.fabricTexture || "—"}</dd>
                  <dt className="text-muted">Lesen</dt><dd>{LICENCE[b.licenceStatus]}</dd>
                  <dt className="text-muted">Rujukan</dt><dd>{b.referencePath ? "Dimuat naik (peribadi)" : "—"}</dd>
                </dl>
                <p className="mt-4 rounded-lg bg-bg p-3 text-xs text-muted">
                  Pratonton pakaian: Baba, songkok hitam, baju batik lengan panjang bermotif {b.motif.toLowerCase()}, {b.primaryColour}
                  {b.secondaryColour ? ` dan ${b.secondaryColour}` : ""}{b.accent && b.accent !== "Tiada" ? `, aksen ${b.accent}` : ""}.
                </p>
                {canApprove && (
                  <div className="mt-4 flex gap-2">
                    <button className="btn-sm" disabled={act.busy || b.approvalStatus === "approved"} onClick={() => approve(b.id, b, "approved")}>Luluskan</button>
                    <button className="btn-sm" disabled={act.busy || b.approvalStatus === "rejected"} onClick={() => approve(b.id, b, "rejected")}>Tolak</button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <ContinuityChecker outfits={outfits ?? []} />
    </div>
  );
}

function NewDesign({ uid }: { uid: string }) {
  const act = useAction();
  const [f, setF] = useState({ name: "", motif: BATIK_MOTIFS[0] as string, primaryColour: BATIK_COLOURS[0] as string, secondaryColour: "", accent: "Champagne Gold", fabricTexture: "", licenceStatus: "original", notes: "" });
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <Card>
      <h2 className="font-serif text-2xl">Tambah reka bentuk batik</h2>
      <form
        className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const file = (form.elements.namedItem("ref") as HTMLInputElement).files?.[0];
          const ok = await act.run(async () => {
            let referencePath: string | null = null;
            if (file) {
              referencePath = `private/comics/batik/patterns/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
              await uploadBytes(ref(storage(), referencePath), file, { contentType: file.type });
            }
            await addDoc(collection(db(), "batikDesigns"), { ...f, referencePath, approvalStatus: "draft", createdBy: uid, createdAt: serverTimestamp() });
          });
          if (ok) {
            form.reset();
            setF({ ...f, name: "", notes: "" });
          }
        }}
      >
        <Field label="Nama reka bentuk"><input required className="input" value={f.name} onChange={up("name")} /></Field>
        <Field label="Motif"><select className="input" value={f.motif} onChange={up("motif")}>{BATIK_MOTIFS.map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="Warna utama"><select className="input" value={f.primaryColour} onChange={up("primaryColour")}>{BATIK_COLOURS.map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="Warna kedua"><select className="input" value={f.secondaryColour} onChange={up("secondaryColour")}><option value="">—</option>{BATIK_COLOURS.map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="Aksen"><select className="input" value={f.accent} onChange={up("accent")}>{BATIK_ACCENTS.map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="Tekstur fabrik"><input className="input" placeholder="cth. sutera, kapas premium" value={f.fabricTexture} onChange={up("fabricTexture")} /></Field>
        <Field label="Status lesen">
          <select className="input" value={f.licenceStatus} onChange={up("licenceStatus")}>
            {Object.entries(LICENCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Gambar rujukan (pilihan)"><input name="ref" type="file" accept="image/*" className="input" /></Field>
        <div className="flex items-end"><button className="btn-primary" disabled={act.busy}>{act.busy ? "Menyimpan…" : "Tambah draf"}</button></div>
      </form>
      <ErrorNote error={act.error} />
    </Card>
  );
}

/** Wardrobe continuity across panels of an episode (panels created in Phase 3 storyboard editor). */
function ContinuityChecker({ outfits }: { outfits: (BabaOutfit & { id: string })[] }) {
  const [episodes] = useCollection<{ title: string }>("comicEpisodes");
  const [ep, setEp] = useState("");
  const [panels] = useCollection<PanelRecord>("comicPanels");
  const scoped = (panels ?? []).filter((p) => (p as PanelRecord & { episodeId?: string }).episodeId === ep);
  const issues = ep ? checkSceneWardrobe(scoped) : [];
  const unapproved = scoped.filter((p) => p.characters.includes("baba") && !outfits.find((o) => o.id === p.babaOutfitId && o.approvalStatus === "approved"));
  return (
    <Card>
      <h2 className="font-serif text-2xl">Wardrobe continuity checker</h2>
      <p className="mt-1 text-sm text-muted">Menyemak bahawa Baba memakai satu pakaian batik yang diluluskan dalam setiap babak.</p>
      <select className="input mt-4 max-w-sm" value={ep} onChange={(e) => setEp(e.target.value)}>
        <option value="">Pilih episod…</option>
        {episodes?.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
      </select>
      {ep && (
        <div className="mt-4 space-y-2 text-sm">
          <p>{scoped.length} panel diperiksa.</p>
          {issues.map((i, n) => <p key={n} className="text-red-700 dark:text-red-300">✕ {i.message}</p>)}
          {unapproved.map((p) => <p key={p.id} className="text-red-700 dark:text-red-300">✕ Panel {p.id}: Baba tanpa pakaian batik yang diluluskan.</p>)}
          {scoped.length > 0 && !issues.length && !unapproved.length && <p className="text-emerald-700 dark:text-emerald-300">✓ Tiada pelanggaran kesinambungan pakaian.</p>}
        </div>
      )}
    </Card>
  );
}
