"use client";

import { useState } from "react";
import { addDoc, arrayUnion, collection, doc, orderBy, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useStudio } from "@/components/studio/auth";
import { Card, Empty, ErrorNote, Field, PageHead, Pill, useAction, useCollection } from "@/components/studio/ui";
import { AYYUHAL_WALAD_EPISODE_PROPOSALS, READER_AGE_BANDS } from "@/lib/comics/canon";
import { canTransition, EPISODE_STAGES, hasAny, isFounder, stageIndex, type EpisodeGates, type EpisodeStage, type Role } from "@/lib/comics/workflow";

type Gates = Omit<EpisodeGates, "unresolvedCharacterProposals" | "unapprovedPanels">;
type Episode = { title: string; seriesId: string; ageBand: string; stage: EpisodeStage; gates: Gates; number?: number };

const GATE_ROLES: { key: keyof Gates; label: string; roles: Role[]; collection?: string }[] = [
  { key: "sourcesVerified", label: "Sumber disahkan", roles: ["academicReviewer", "turathResearcher"] },
  { key: "jawiApproved", label: "Semakan Jawi lulus", roles: ["jawiEditor"], collection: "jawiReviews" },
  { key: "scholarlyApproved", label: "Semakan ilmiah lulus", roles: ["academicReviewer"], collection: "scholarlyReviews" },
  { key: "editorialApproved", label: "Semakan editorial lulus", roles: ["comicEditor"], collection: "editorialReviews" },
  { key: "founderApproved", label: "Kelulusan pengasas", roles: ["founder"], collection: "publicationApprovals" },
];

export default function Episodes() {
  const { user, claims } = useStudio();
  const [series] = useCollection<{ title: string; order: number; status: string }>("comicSeries", orderBy("order"));
  const [episodes, error] = useCollection<Episode>("comicEpisodes", orderBy("createdAt", "desc"));
  const [proposals] = useCollection<{ status: string; episodeId?: string }>("characterProposals");
  const [panels] = useCollection<{ status: string; episodeId?: string }>("comicPanels");
  const act = useAction();
  const canCreate = hasAny(claims, ["comicDirector", "comicWriter"]);
  const [f, setF] = useState({ title: "", seriesId: "", ageBand: "Seisi keluarga" });

  const gatesFor = (e: Episode & { id: string }): EpisodeGates => ({
    ...e.gates,
    unresolvedCharacterProposals: proposals?.filter((p) => p.episodeId === e.id && ["proposed", "founder_review", "character_design"].includes(p.status)).length ?? 0,
    unapprovedPanels: panels?.filter((p) => p.episodeId === e.id && p.status !== "approved").length ?? 0,
  });

  async function move(e: Episode & { id: string }, to: EpisodeStage) {
    await act.run(async () => {
      const r = canTransition(e.stage, to, claims, gatesFor(e));
      if (!r.ok) throw new Error(r.reasons.join(" "));
      await updateDoc(doc(db(), "comicEpisodes", e.id), {
        stage: to,
        history: arrayUnion({ from: e.stage, to, by: user.uid, at: new Date().toISOString() }),
        updatedAt: serverTimestamp(),
      });
    });
  }

  async function setGate(e: Episode & { id: string }, key: keyof Gates, value: boolean, coll?: string) {
    await act.run(async () => {
      const b = writeBatch(db());
      b.update(doc(db(), "comicEpisodes", e.id), { [`gates.${key}`]: value, updatedAt: serverTimestamp() });
      // Every approval decision leaves an immutable review record.
      if (coll) b.set(doc(collection(db(), coll)), { episodeId: e.id, gate: key, approved: value, by: user.uid, at: serverTimestamp() });
      await b.commit();
    });
  }

  return (
    <div className="space-y-8">
      <PageHead eyebrow="Production" title="Episod & Siri" lead="18 peringkat produksi. Peringkat tidak boleh dilangkau, dan penerbitan memerlukan kelulusan sumber, Jawi, ilmiah, editorial dan pengasas." />
      <ErrorNote error={error || act.error} />

      {canCreate && (
        <Card>
          <h2 className="font-serif text-2xl">Episod baharu</h2>
          {series?.length === 0 && <p className="mt-2 text-sm text-muted">Tiada siri. Jalankan <code>npm run seed:comics</code> untuk siri cadangan.</p>}
          <form
            className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            onSubmit={(ev) => {
              ev.preventDefault();
              act.run(() =>
                addDoc(collection(db(), "comicEpisodes"), {
                  ...f,
                  stage: "idea",
                  gates: { sourcesVerified: false, jawiApproved: false, scholarlyApproved: false, editorialApproved: false, founderApproved: false },
                  titleIsContemporaryAdaptation: true,
                  history: [],
                  createdBy: user.uid,
                  createdAt: serverTimestamp(),
                }),
              );
            }}
          >
            <Field label="Tajuk" hint="Tajuk cadangan ialah adaptasi kontemporari, bukan tajuk bab asal kitab.">
              <input list="ep-titles" required className="input" placeholder={`cth. ${AYYUHAL_WALAD_EPISODE_PROPOSALS[0]}`} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
              <datalist id="ep-titles">{AYYUHAL_WALAD_EPISODE_PROPOSALS.map((t) => <option key={t} value={t} />)}</datalist>
            </Field>
            <Field label="Siri">
              <select required className="input" value={f.seriesId} onChange={(e) => setF({ ...f, seriesId: e.target.value })}>
                <option value="">Pilih siri…</option>
                {series?.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </Field>
            <Field label="Kategori umur pembaca">
              <select className="input" value={f.ageBand} onChange={(e) => setF({ ...f, ageBand: e.target.value })}>
                {READER_AGE_BANDS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <div className="flex items-end"><button className="btn-primary" disabled={act.busy}>Cipta episod</button></div>
          </form>
        </Card>
      )}

      {episodes?.length === 0 && <Empty>Belum ada episod.</Empty>}
      <ul className="space-y-4">
        {episodes?.map((e) => {
          const i = stageIndex(e.stage);
          const next = EPISODE_STAGES[i + 1];
          const g = gatesFor(e);
          const check = next ? canTransition(e.stage, next.id, claims, g) : null;
          return (
            <li key={e.id}>
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-2xl">{e.title}</p>
                    <p className="text-sm text-muted">{series?.find((s) => s.id === e.seriesId)?.title ?? e.seriesId} · {e.ageBand}</p>
                  </div>
                  <Pill tone={e.stage === "published" ? "ok" : "warn"}>{i + 1}. {EPISODE_STAGES[i].label}</Pill>
                </div>
                <div className="mt-4 flex gap-0.5">
                  {EPISODE_STAGES.map((s, n) => (
                    <span key={s.id} title={s.label} className={`h-1.5 flex-1 rounded-full ${n <= i ? "bg-gold" : "bg-bg"}`} />
                  ))}
                </div>
                <div className="mt-5 grid gap-2 sm:grid-cols-5">
                  {GATE_ROLES.map((gr) => {
                    const v = e.gates?.[gr.key] ?? false;
                    const allowed = gr.key === "founderApproved" ? isFounder(claims) || claims.superAdmin === true : hasAny(claims, gr.roles);
                    return (
                      <div key={gr.key} className="rounded-xl border border-line p-3 text-xs">
                        <p className="font-medium">{gr.label}</p>
                        <p className={v ? "text-emerald-700 dark:text-emerald-300" : "text-muted"}>{v ? "✓ Lulus" : "Belum"}</p>
                        {allowed && (
                          <button className="btn-sm mt-2" disabled={act.busy} onClick={() => setGate(e, gr.key, !v, gr.collection)}>{v ? "Tarik balik" : "Luluskan"}</button>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-muted">Cadangan watak belum diputuskan: {g.unresolvedCharacterProposals} · Panel belum lulus visual: {g.unapprovedPanels}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  {next && (
                    <button className="btn-sm" disabled={act.busy || !check?.ok} onClick={() => move(e, next.id)}>Seterusnya: {next.label} →</button>
                  )}
                  {i > 0 && hasAny(claims, ["comicDirector", "comicEditor"]) && (
                    <select className="input max-w-xs !py-1 text-xs" value="" onChange={(ev) => ev.target.value && move(e, ev.target.value as EpisodeStage)}>
                      <option value="">Hantar balik ke…</option>
                      {EPISODE_STAGES.slice(0, i).map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  )}
                  {check && !check.ok && <p className="w-full text-xs text-amber-700 dark:text-amber-300">{check.reasons.join(" ")}</p>}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
