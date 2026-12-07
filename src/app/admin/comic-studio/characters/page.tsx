"use client";

import Link from "next/link";
import { orderBy } from "firebase/firestore";
import { Empty, ErrorNote, PageHead, Pill, useCollection } from "@/components/studio/ui";

type Char = { name: string; nickname?: string; canonicalAge: number; isCore: boolean; role?: string; approvalStatus: string; visualApprovalStatus?: string };

export default function Characters() {
  const [rows, error] = useCollection<Char>("comicCharacters", orderBy("canonicalAge", "desc"));
  const core = rows?.filter((r) => r.isCore) ?? [];
  const extra = rows?.filter((r) => !r.isCore) ?? [];
  return (
    <div className="space-y-8">
      <PageHead
        eyebrow="Single source of truth"
        title="Character Bible"
        lead="Lima watak teras rasmi dan watak tambahan yang diluluskan. Rupa watak tidak dimuktamadkan sebelum pengasas meluluskan gambar rujukan."
      />
      <ErrorNote error={error} />
      {rows?.length === 0 && <Empty>Character Bible kosong. Jalankan <code>npm run seed:comics</code>.</Empty>}
      {core.length > 0 && <Table title="Keluarga BENABI (teras)" rows={core} />}
      {extra.length > 0 && <Table title="Watak tambahan" rows={extra} />}
    </div>
  );
}

function Table({ title, rows }: { title: string; rows: (Char & { id: string })[] }) {
  return (
    <section>
      <h2 className="font-serif text-2xl">{title}</h2>
      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
        {rows.map((c) => (
          <li key={c.id}>
            <Link href={`/admin/comic-studio/characters/${c.id}`} className="flex flex-wrap items-center gap-4 px-5 py-4 hover:bg-bg">
              <span className="w-28 font-serif text-xl">{c.nickname ?? c.name}</span>
              <span className="w-40 text-sm text-muted">{c.name}</span>
              <span className="w-20 text-sm">{c.canonicalAge} tahun</span>
              <span className="flex-1 text-sm text-muted">{c.role}</span>
              {c.approvalStatus !== "approved" && <Pill tone="warn">Watak belum diluluskan</Pill>}
              <Pill tone={c.visualApprovalStatus === "approved" ? "ok" : "warn"}>
                {c.visualApprovalStatus === "approved" ? "Visual diluluskan" : "Menunggu rujukan visual"}
              </Pill>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
