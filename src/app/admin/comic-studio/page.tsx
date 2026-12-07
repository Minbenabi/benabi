"use client";

import Link from "next/link";
import { Card, Empty, ErrorNote, PageHead, Pill, useCollection } from "@/components/studio/ui";
import { CORE_CHARACTERS } from "@/lib/comics/canon";
import { EPISODE_STAGES, stageIndex, type EpisodeStage } from "@/lib/comics/workflow";
import { PANEL_STATUSES, type PanelStatus } from "@/lib/comics/consistency";

type Episode = { title: string; seriesTitle?: string; stage: EpisodeStage };
type Char = { name: string; canonicalAge: number; isCore: boolean; visualApprovalStatus?: string };

/** Production dashboard — every number here is a live count from Firestore. Nothing is estimated. */
export default function Dashboard() {
  const [episodes, e1] = useCollection<Episode>("comicEpisodes");
  const [chars, e2] = useCollection<Char>("comicCharacters");
  const [proposals] = useCollection<{ status: string }>("characterProposals");
  const [outfits] = useCollection<{ approvalStatus: string }>("approvedBabaOutfits");
  const [panels] = useCollection<{ status: PanelStatus }>("comicPanels");
  const [jobs] = useCollection<{ status: string; estimatedCostMYR?: number; actualCostMYR?: number }>("aiGenerationJobs");

  const n = (x: unknown[] | null) => (x === null ? "…" : x.length);
  const pendingProposals = proposals?.filter((p) => ["proposed", "founder_review", "character_design"].includes(p.status)) ?? null;
  const seeded = chars?.filter((c) => c.isCore).length ?? 0;
  const actualCost = jobs?.reduce((s, j) => s + (j.actualCostMYR ?? 0), 0);

  return (
    <div className="space-y-10">
      <PageHead eyebrow="BENABI Comic Universe" title="Papan Produksi" lead="Status sebenar produksi daripada Firestore. Tiada statistik rekaan." />
      <ErrorNote error={e1 || e2} />

      {chars !== null && seeded < CORE_CHARACTERS.length && (
        <Card className="border-amber-500/50">
          <p className="font-medium">Watak teras belum lengkap ({seeded}/5).</p>
          <p className="mt-1 text-sm text-muted">Jalankan <code>npm run seed:comics</code> untuk menanam lima watak rasmi (lihat docs/FIREBASE_SETUP.md).</p>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Episod" value={n(episodes)} href="/admin/comic-studio/episodes" />
        <Stat label="Watak dalam Bible" value={n(chars)} href="/admin/comic-studio/characters" />
        <Stat label="Cadangan watak menunggu" value={n(pendingProposals)} href="/admin/comic-studio/proposals" />
        <Stat label="Pakaian Baba diluluskan" value={outfits === null ? "…" : outfits.filter((o) => o.approvalStatus === "approved").length} href="/admin/comic-studio/batik" />
      </div>

      <Card>
        <h2 className="font-serif text-2xl">Kelulusan visual watak teras</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-5">
          {CORE_CHARACTERS.map((c) => {
            const doc = chars?.find((x) => x.id === c.characterId);
            const ok = doc?.visualApprovalStatus === "approved";
            return (
              <li key={c.characterId} className="rounded-xl border border-line p-3">
                <p className="font-medium">{c.nickname}</p>
                <p className="text-xs text-muted">{c.canonicalAge} tahun</p>
                <div className="mt-2">{!doc ? <Pill tone="bad">Belum ditanam</Pill> : ok ? <Pill tone="ok">Diluluskan</Pill> : <Pill tone="warn">Menunggu rujukan</Pill>}</div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <h2 className="font-serif text-2xl">Saluran produksi episod</h2>
        {episodes?.length === 0 ? (
          <div className="mt-4"><Empty>Belum ada episod. Cipta episod pertama di halaman Episod & Siri.</Empty></div>
        ) : (
          <ol className="mt-4 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {EPISODE_STAGES.map((s, i) => {
              const count = episodes?.filter((e) => stageIndex(e.stage) === i).length ?? 0;
              return (
                <li key={s.id} className="flex items-center justify-between rounded-lg px-3 py-2 text-sm odd:bg-bg">
                  <span><span className="mr-2 text-muted">{String(i + 1).padStart(2, "0")}</span>{s.label}</span>
                  <span className={count ? "font-semibold" : "text-muted"}>{count}</span>
                </li>
              );
            })}
          </ol>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-serif text-2xl">Status panel</h2>
          {panels?.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Belum ada panel. Editor storyboard & panel ialah Fasa 3.</p>
          ) : (
            <ul className="mt-3 space-y-1 text-sm">
              {PANEL_STATUSES.map((s) => (
                <li key={s} className="flex justify-between"><span>{s.replaceAll("_", " ")}</span><span>{panels?.filter((p) => p.status === s).length ?? "…"}</span></li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="font-serif text-2xl">Penggunaan AI</h2>
          <ul className="mt-3 space-y-1 text-sm">
            <li className="flex justify-between"><span>Tugasan menunggu kelulusan</span><span>{jobs?.filter((j) => j.status === "awaiting_approval").length ?? "…"}</span></li>
            <li className="flex justify-between"><span>Jumlah tugasan</span><span>{n(jobs)}</span></li>
            <li className="flex justify-between"><span>Kos sebenar direkod</span><span>{actualCost === undefined ? "…" : actualCost ? `RM ${actualCost.toFixed(2)}` : "Belum ada"}</span></li>
          </ul>
          <p className="mt-3 text-xs text-muted">Tiada API berbayar disambungkan. Penjanaan imej memerlukan kelulusan pengasas.</p>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number | string; href: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-gold">
      <p className="font-serif text-4xl">{value}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </Link>
  );
}
