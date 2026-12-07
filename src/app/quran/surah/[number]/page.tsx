import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuranJsonLd } from "@/components/quran/jsonld";
import { Availability, QuranBand, SourceNotice, TrackList } from "@/components/quran/ui";
import { getQuranLibrary, tracksForSurah } from "@/lib/quran/data";
import { juzForSurah, RECITER_NAME, surah, SURAHS } from "@/lib/quran/model";

export function generateStaticParams() {
  return SURAHS.map((s) => ({ number: String(s.number) }));
}

const parse = (v: string) => (/^\d{1,3}$/.test(v) ? surah(Number(v)) : undefined);

export async function generateMetadata({ params }: PageProps<"/quran/surah/[number]">): Promise<Metadata> {
  const s = parse((await params).number);
  if (!s) return { title: "Surah tidak ditemui" };
  const lib = await getQuranLibrary();
  const has = tracksForSurah(lib, s.number).length > 0;
  const title = `Surah ${s.rumi} (${s.arabic}) — Bacaan ${RECITER_NAME}`;
  const description = has
    ? `Dengar bacaan Surah ${s.rumi} (${s.ms}), ${s.verses} ayat, oleh ${RECITER_NAME}. Percuma tanpa pendaftaran.`
    : `Surah ${s.rumi} (${s.ms}) — ${s.verses} ayat, ${s.revelation === "makki" ? "Makkiyyah" : "Madaniyyah"}. Rakaman belum diterbitkan.`;
  return {
    title,
    description,
    alternates: { canonical: `/quran/surah/${s.number}` },
    openGraph: { title, description, url: `/quran/surah/${s.number}` },
    // Pages without audio are useful for navigation but thin for search.
    robots: has ? undefined : { index: false, follow: true },
  };
}

export default async function SurahPage({ params }: PageProps<"/quran/surah/[number]">) {
  const s = parse((await params).number);
  if (!s) notFound();
  const lib = await getQuranLibrary();
  const tracks = tracksForSurah(lib, s.number);
  const row = lib.coverage.surahs[s.number - 1];
  const prev = surah(s.number - 1);
  const next = surah(s.number + 1);
  return (
    <>
      <QuranJsonLd tracks={tracks} crumbs={[{ name: "Al-Quran", href: "/quran" }, { name: `Surah ${s.rumi}`, href: `/quran/surah/${s.number}` }]} />
      <QuranBand current="">
        <div className="grid gap-10 py-14 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            <nav aria-label="Serbuk roti" className="text-sm text-ivory/55">
              <Link href="/quran" className="hover:text-ivory">Al-Quran</Link> <span aria-hidden>/</span> Surah {s.number}
            </nav>
            <h1 className="mt-6 font-serif text-5xl sm:text-6xl">{s.rumi}</h1>
            <p className="mt-3 text-lg text-ivory/70">{s.ms} · <span lang="en">{s.en}</span></p>
          </div>
          <p lang="ar" dir="rtl" className="arabic text-6xl leading-tight text-gold sm:text-7xl md:col-span-5 md:self-end md:text-left">{s.arabic}</p>
        </div>
        <dl className="grid grid-cols-2 gap-y-4 border-t border-ivory/10 py-6 text-sm sm:grid-cols-4">
          <div><dt className="text-ivory/50">Surah</dt><dd className="mt-1 tabular-nums">{s.number} / 114</dd></div>
          <div><dt className="text-ivory/50">Ayat</dt><dd className="mt-1 tabular-nums">{s.verses}</dd></div>
          <div><dt className="text-ivory/50">Penurunan</dt><dd className="mt-1">{s.revelation === "makki" ? "Makkiyyah" : "Madaniyyah"}</dd></div>
          <div><dt className="text-ivory/50">Juzuk</dt><dd className="mt-1">{juzForSurah(s.number).map((j, i) => <span key={j}>{i > 0 && ", "}<Link href={`/quran/juz/${j}`} className="underline decoration-ivory/30 underline-offset-4 hover:decoration-gold">{j}</Link></span>)}</dd></div>
        </dl>
      </QuranBand>

      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <SourceNotice lib={lib} />
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-3xl">Bacaan</h2>
          <p className="text-sm"><Availability row={row} /></p>
        </div>
        <div className="mt-6">
          {tracks.length ? (
            <TrackList tracks={tracks} queue={lib.tracks} />
          ) : (
            <div className="border-y border-line py-12">
              <p className="font-serif text-2xl">Belum dirakam</p>
              <p className="mt-2 max-w-xl text-muted">
                Bacaan Surah {s.rumi} akan diterbitkan di sini selepas dirakam dan melalui semakan audio serta tajwid.
              </p>
            </div>
          )}
        </div>

        <nav aria-label="Surah bersebelahan" className="mt-16 flex justify-between gap-6 border-t border-line pt-6 text-sm">
          {prev ? <Link href={`/quran/surah/${prev.number}`} className="hover:underline">← {prev.number}. {prev.rumi}</Link> : <span />}
          {next ? <Link href={`/quran/surah/${next.number}`} className="text-right hover:underline">{next.number}. {next.rumi} →</Link> : <span />}
        </nav>
      </div>
    </>
  );
}
