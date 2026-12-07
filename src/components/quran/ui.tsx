import Link from "next/link";
import { formatTime, STATUS_LABELS, type CoverageRow, type Track } from "@/lib/quran/model";
import type { QuranLibrary } from "@/lib/quran/data";
import { PlayButton } from "./player";

export const QURAN_NAV = [
  { href: "/quran", label: "Indeks" },
  { href: "/quran/listen", label: "Dengar" },
  { href: "/quran/reciter", label: "Qari" },
  { href: "/quran/downloads", label: "Muat turun" },
];

/** Emerald band shared by every /quran page. */
export function QuranBand({ children, current }: { children: React.ReactNode; current: string }) {
  return (
    <section className="bg-emerald-deep text-ivory">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <nav aria-label="BENABI QURAN" className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-ivory/10 py-4 text-sm">
          <span className="w-full text-[0.7rem] tracking-[0.28em] text-gold uppercase sm:w-auto">BENABI QURAN</span>
          {QURAN_NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={current === n.href ? "page" : undefined} className={current === n.href ? "text-ivory" : "text-ivory/60 hover:text-ivory"}>
              {n.label}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </section>
  );
}

/** Honest availability: only "Tersedia" when every verse is covered by a published recording. */
export function Availability({ row }: { row: CoverageRow }) {
  if (row.complete) return <span className="text-forest dark:text-gold">Tersedia</span>;
  if (row.published > 0)
    return (
      <span className="text-forest dark:text-gold">
        Sebahagian · {row.published}/{row.total} ayat
      </span>
    );
  return <span className="text-muted">{STATUS_LABELS[row.status]}</span>;
}

export function TrackList({ tracks, queue }: { tracks: Track[]; queue: Track[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {tracks.map((t) => (
        <li key={t.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-5">
          <PlayButton track={t} queue={queue} className="rounded-[2px] bg-forest px-4 py-2 text-sm text-ivory hover:bg-emerald-deep dark:bg-gold dark:text-ink" />
          <div className="min-w-0 flex-1">
            <p className="font-serif text-xl">{t.title}</p>
            <p className="text-sm text-muted">
              {t.subtitle} · {formatTime(t.durationSec)}
            </p>
          </div>
          {t.downloadable && (
            <a href={t.src} download className="text-sm underline decoration-line underline-offset-4 hover:decoration-fg">
              Muat turun
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SourceNotice({ lib }: { lib: QuranLibrary }) {
  if (lib.source === "firestore") return null;
  return (
    <p role="status" className="border-l-2 border-gold pl-4 text-sm text-muted">
      Katalog rakaman tidak dapat dimuatkan sekarang. Senarai surah di bawah ialah metadata al-Quran sahaja — tiada rakaman dipaparkan sehingga sambungan pulih.
    </p>
  );
}
