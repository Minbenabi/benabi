"use client";

import { useState } from "react";
import { addDoc, collection, doc, orderBy, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useStudio } from "@/components/studio/auth";
import { Card, Empty, ErrorNote, Field, PageHead, Pill, useAction, useCollection } from "@/components/studio/ui";
import { hasAny, isFounder, nextProposalStatuses, PROPOSAL_LABELS, type ProposalStatus } from "@/lib/comics/workflow";

type Proposal = {
  name: string;
  age: number;
  gender: string;
  storyRole: string;
  relationship: string;
  personality: string;
  appearance: string;
  attire: string;
  reason: string;
  episodes: string;
  status: ProposalStatus;
  replacedWith?: string;
  founderNote?: string;
};

const ACTION_LABEL: Partial<Record<ProposalStatus, string>> = {
  founder_review: "Hantar untuk semakan pengasas",
  character_design: "Lulus konsep → reka bentuk",
  proposed: "Minta suntingan",
  rejected: "Tolak",
  replaced: "Ganti dengan watak sedia ada",
  founder_approved: "Luluskan reka bentuk akhir",
  in_library: "Masukkan ke perpustakaan watak",
};

const empty = { episodeId: "", name: "", age: "", gender: "lelaki", storyRole: "", relationship: "", personality: "", appearance: "", attire: "", reason: "", episodes: "" };

export default function Proposals() {
  const { user, claims } = useStudio();
  const [rows, error] = useCollection<Proposal>("characterProposals", orderBy("createdAt", "desc"));
  const [chars] = useCollection<{ name: string; isCore: boolean }>("comicCharacters");
  const [episodes] = useCollection<{ title: string }>("comicEpisodes");
  const canPropose = hasAny(claims, ["comicDirector", "comicWriter", "characterDesigner"]);
  const founder = isFounder(claims) || claims.superAdmin === true;
  const act = useAction();
  const [f, setF] = useState(empty);
  const [note, setNote] = useState<Record<string, string>>({});
  const [replaceWith, setReplaceWith] = useState<Record<string, string>>({});

  async function move(p: Proposal & { id: string }, to: ProposalStatus) {
    await act.run(async () => {
      if (to === "replaced" && !replaceWith[p.id]) throw new Error("Pilih watak sedia ada sebagai pengganti.");
      const b = writeBatch(db());
      b.update(doc(db(), "characterProposals", p.id), {
        status: to,
        founderNote: note[p.id] ?? p.founderNote ?? null,
        ...(to === "replaced" ? { replacedWith: replaceWith[p.id] } : {}),
        updatedAt: serverTimestamp(),
        history: [...((p as unknown as { history?: unknown[] }).history ?? []), { from: p.status, to, by: user.uid, at: new Date().toISOString() }],
      });
      if (founder && ["character_design", "rejected", "replaced", "founder_approved", "proposed"].includes(to))
        b.set(doc(collection(db(), "characterApprovals")), { proposalId: p.id, decision: to, note: note[p.id] ?? null, by: user.uid, at: serverTimestamp() });
      // Founder's final approval registers the character in the Character Bible (approved, non-core).
      if (to === "founder_approved")
        b.set(doc(db(), "comicCharacters", `x-${p.id}`), {
          characterId: `x-${p.id}`,
          name: p.name,
          nickname: p.name,
          canonicalAge: Number(p.age),
          gender: p.gender,
          role: p.storyRole,
          roleMs: p.storyRole,
          relationship: p.relationship,
          isCore: false,
          approvalStatus: "approved",
          visualApprovalStatus: "pending_reference_approval",
          dialogueBand: Number(p.age) >= 13 ? "adult" : Number(p.age) >= 8 ? "child_9" : Number(p.age) >= 6 ? "child_7" : "preschool",
          proposalId: p.id,
          version: 1,
          createdAt: serverTimestamp(),
        });
      await b.commit();
    });
  }

  return (
    <div className="space-y-8">
      <PageHead
        eyebrow="Additional Character Approval"
        title="Kelulusan Watak Tambahan"
        lead="Proposed → Founder Review → Character Design → Founder Approval → Character Library. Watak bernama atau berulang tidak boleh digunakan tanpa kelulusan pengasas."
      />
      <ErrorNote error={error || act.error} />

      {canPropose && (
        <Card>
          <h2 className="font-serif text-2xl">Cadangan watak baharu</h2>
          <form
            className="mt-5 grid gap-4 sm:grid-cols-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await act.run(() =>
                addDoc(collection(db(), "characterProposals"), { ...f, age: Number(f.age), status: "proposed", proposedBy: user.uid, history: [], createdAt: serverTimestamp() }),
              );
              if (ok) setF(empty);
            }}
          >
            {(
              [
                ["name", "Cadangan nama"],
                ["age", "Umur fiksyen"],
                ["storyRole", "Peranan dalam cerita"],
                ["relationship", "Hubungan dengan keluarga BENABI"],
                ["personality", "Personaliti"],
                ["appearance", "Cadangan rupa"],
                ["attire", "Cadangan pakaian"],
                ["episodes", "Episod yang terlibat"],
              ] as const
            ).map(([k, label]) => (
              <Field key={k} label={label}>
                <input required={k === "name" || k === "age" || k === "storyRole"} type={k === "age" ? "number" : "text"} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
              </Field>
            ))}
            <Field label="Jantina">
              <select className="input" value={f.gender} onChange={(e) => setF({ ...f, gender: e.target.value })}>
                <option value="lelaki">Lelaki</option>
                <option value="perempuan">Perempuan</option>
              </select>
            </Field>
            <Field label="Episod berkaitan (untuk gate produksi)">
              <select className="input" value={f.episodeId} onChange={(e) => setF({ ...f, episodeId: e.target.value })}>
                <option value="">—</option>
                {episodes?.map((ep) => <option key={ep.id} value={ep.id}>{ep.title}</option>)}
              </select>
            </Field>
            <Field label="Sebab watak diperlukan">
              <input required className="input" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} />
            </Field>
            <div><button className="btn-primary" disabled={act.busy}>Hantar cadangan</button></div>
          </form>
        </Card>
      )}

      {rows?.length === 0 && <Empty>Tiada cadangan watak tambahan.</Empty>}
      <ul className="space-y-4">
        {rows?.map((p) => {
          const next = nextProposalStatuses(p.status, claims);
          return (
            <li key={p.id}>
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-2xl">{p.name} <span className="text-base text-muted">· {p.age} tahun · {p.gender}</span></p>
                    <p className="text-sm text-muted">{p.storyRole} — {p.relationship}</p>
                  </div>
                  <Pill tone={p.status === "rejected" ? "bad" : p.status === "founder_approved" || p.status === "in_library" ? "ok" : "warn"}>{PROPOSAL_LABELS[p.status]}</Pill>
                </div>
                <dl className="mt-4 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  <dt className="text-muted">Personaliti</dt><dd>{p.personality || "—"}</dd>
                  <dt className="text-muted">Rupa</dt><dd>{p.appearance || "—"}</dd>
                  <dt className="text-muted">Pakaian</dt><dd>{p.attire || "—"}</dd>
                  <dt className="text-muted">Sebab</dt><dd>{p.reason}</dd>
                  <dt className="text-muted">Episod</dt><dd>{p.episodes || "—"}</dd>
                  {p.replacedWith && (<><dt className="text-muted">Diganti dengan</dt><dd>{p.replacedWith}</dd></>)}
                  {p.founderNote && (<><dt className="text-muted">Nota pengasas</dt><dd>{p.founderNote}</dd></>)}
                </dl>
                {next.length > 0 && (
                  <div className="mt-5 space-y-3 border-t border-line pt-4">
                    {founder && <input className="input" placeholder="Nota pengasas (pilihan)" value={note[p.id] ?? ""} onChange={(e) => setNote({ ...note, [p.id]: e.target.value })} />}
                    {next.includes("replaced") && (
                      <select className="input max-w-xs" value={replaceWith[p.id] ?? ""} onChange={(e) => setReplaceWith({ ...replaceWith, [p.id]: e.target.value })}>
                        <option value="">Pengganti (watak sedia ada)…</option>
                        {chars?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {next.map((to) => (
                        <button key={to} className="btn-sm" disabled={act.busy} onClick={() => move(p, to)}>{ACTION_LABEL[to] ?? to}</button>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
