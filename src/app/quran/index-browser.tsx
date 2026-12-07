"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { JUZ, rangeLabel, STATUS_LABELS, SURAHS, type CoverageRow } from "@/lib/quran/model";

type Props = { surahRows: CoverageRow[]; juzRows: CoverageRow[] };
type Filter = "all" | "available" | "makki" | "madani";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ'’`-]/g, "").replace(/\s+/g, " ");

export function IndexBrowser({ surahRows, juzRows }: Props) {
  const [mode, setMode] = useState<"surah" | "juz">("surah");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const surahs = useMemo(() => {
    const nq = norm(q.trim());
    return SURAHS.filter((s, i) => {
      const r = surahRows[i];
      if (filter === "available" && r.published === 0) return false;
      if (filter === "makki" && s.revelation !== "makki") return false;
      if (filter === "madani" && s.revelation !== "madani") return false;
      if (!nq) return true;
      return String(s.number) === nq || norm(s.rumi).includes(nq) || norm(s.ms).includes(nq) || norm(s.en).includes(nq) || s.arabic.includes(q.trim());
    });
  }, [q, filter, surahRows]);

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <div className="flex gap-8 text-lg" role="tablist" aria-label="Susun mengikut">
          {(["surah", "juz"] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`-mb-[25px] border-b-2 pb-5 font-serif ${mode === m ? "border-forest text-fg dark:border-gold" : "border-transparent text-muted hover:text-fg"}`}>
              {m === "surah" ? "Mengikut Surah" : "Mengikut Juzuk"}
            </button>
          ))}
        </div>
        {mode === "surah" && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="sr-only" htmlFor="q">Cari surah</label>
            <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari: nombor, nama, maksud…" className="input sm:w-64" />
            <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} aria-label="Tapis" className="input sm:w-44">
              <option value="all">Semua surah</option>
              <option value="available">Ada rakaman</option>
              <option value="makki">Makkiyyah</option>
              <option value="madani">Madaniyyah</option>
            </select>
          </div>
        )}
      </div>

      {mode === "surah" ? (
        surahs.length ? (
          <ol className="divide-y divide-line">
            {surahs.map((s) => {
              const r = surahRows[s.number - 1];
              return (
                <li key={s.number}>
                  <Link href={`/quran/surah/${s.number}`} className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-1 py-4 sm:grid-cols-[3rem_1fr_9rem_10rem_auto]">
                    <span className="text-sm tabular-nums text-muted">{s.number}</span>
                    <span className="min-w-0">
                      <span className="block font-serif text-xl group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">{s.rumi}</span>
                      <span className="block truncate text-sm text-muted">{s.ms} · {s.en}</span>
                    </span>
                    <span className="hidden text-sm text-muted sm:block">{s.verses} ayat · {s.revelation === "makki" ? "Makkiyyah" : "Madaniyyah"}</span>
                    <span className="col-start-2 text-xs sm:col-start-auto sm:text-sm">
                      <Status row={r} />
                    </span>
                    <span lang="ar" dir="rtl" className="arabic col-start-3 row-span-2 row-start-1 text-2xl sm:col-start-auto sm:row-span-1">{s.arabic}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="py-16 text-center text-muted">Tiada surah sepadan dengan carian ini.</p>
        )
      ) : (
        <ol className="grid gap-x-10 sm:grid-cols-2">
          {JUZ.map((j) => {
            const r = juzRows[j.number - 1];
            return (
              <li key={j.number} className="border-b border-line">
                <Link href={`/quran/juz/${j.number}`} className="group flex items-baseline gap-4 py-4">
                  <span className="w-10 font-serif text-3xl text-forest dark:text-gold">{j.number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">
                      {rangeLabel(j.ranges[0])} → {rangeLabel(j.ranges[j.ranges.length - 1])}
                    </span>
                    <span className="text-xs"><Status row={r} /></span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function Status({ row }: { row: CoverageRow }) {
  if (row.complete) return <span className="text-forest dark:text-gold">● Tersedia</span>;
  if (row.published) return <span className="text-forest dark:text-gold">◐ Sebahagian ({row.published}/{row.total})</span>;
  return <span className="text-muted">{STATUS_LABELS[row.status]}</span>;
}
