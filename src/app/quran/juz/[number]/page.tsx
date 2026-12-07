import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuranJsonLd } from "@/components/quran/jsonld";
import { Availability, QuranBand, SourceNotice, TrackList } from "@/components/quran/ui";
import { getQuranLibrary } from "@/lib/quran/data";
import { JUZ, juz, rangeLabel, RECITER_NAME, surah } from "@/lib/quran/model";

export function generateStaticParams() {
  return JUZ.map((j) => ({ number: String(j.number) }));
}
const parse = (v: string) => (/^\d{1,2}$/.test(v) ? juz(Number(v)) : undefined);

export async function generateMetadata({ params }: PageProps<"/quran/juz/[number]">): Promise<Metadata> {
  const j = parse((await params).number);
  if (!j) return { title: "Juzuk tidak ditemui" };
  const title = `Juzuk ${j.number} — Bacaan ${RECITER_NAME}`;
  const description = `Juzuk ${j.number}: ${rangeLabel(j.ranges[0])} hingga ${rangeLabel(j.ranges[j.ranges.length - 1])}.`;
  return { title, description, alternates: { canonical: `/quran/juz/${j.number}` }, openGraph: { title, description, url: `/quran/juz/${j.number}` } };
}

export default async function JuzPage({ params }: PageProps<"/quran/juz/[number]">) {
  const j = parse((await params).number);
  if (!j) notFound();
  const lib = await getQuranLibrary();
  const tracks = lib.tracks.filter((t) => t.segments.some((s) => j.ranges.some((r) => r.surah === s.surah && r.from <= s.to && r.to >= s.from)));
  const row = lib.coverage.juz[j.number - 1];
  return (
    <>
      <QuranJsonLd tracks={tracks} crumbs={[{ name: "Al-Quran", href: "/quran" }, { name: `Juzuk ${j.number}`, href: `/quran/juz/${j.number}` }]} />
      <QuranBand current="">
        <div className="py-14 md:py-20">
          <nav aria-label="Serbuk roti" className="text-sm text-ivory/55">
            <Link href="/quran" className="hover:text-ivory">Al-Quran</Link> <span aria-hidden>/</span> Juzuk
          </nav>
          <h1 className="mt-6 font-serif text-6xl">Juzuk {j.number}</h1>
          <p className="mt-3 text-lg text-ivory/70">{rangeLabel(j.ranges[0])} → {rangeLabel(j.ranges[j.ranges.length - 1])}</p>
        </div>
      </QuranBand>
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <SourceNotice lib={lib} />
        <div className="grid gap-14 md:grid-cols-12">
          <section className="md:col-span-4" aria-labelledby="kandungan">
            <h2 id="kandungan" className="eyebrow">Kandungan juzuk</h2>
            <ol className="mt-4 divide-y divide-line border-y border-line">
              {j.ranges.map((r) => {
                const s = surah(r.surah)!;
                return (
                  <li key={r.surah}>
                    <Link href={`/quran/surah/${r.surah}`} className="flex items-baseline justify-between gap-3 py-3 hover:underline">
                      <span>{s.number}. {s.rumi}</span>
                      <span className="text-sm text-muted tabular-nums">{r.from === 1 && r.to === s.verses ? `${s.verses} ayat` : `ayat ${r.from}–${r.to}`}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
          <section className="md:col-span-8" aria-labelledby="bacaan">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="bacaan" className="font-serif text-3xl">Bacaan</h2>
              <p className="text-sm"><Availability row={row} /></p>
            </div>
            <div className="mt-6">
              {tracks.length ? (
                <TrackList tracks={tracks} queue={tracks} />
              ) : (
                <div className="border-y border-line py-12">
                  <p className="font-serif text-2xl">Belum dirakam</p>
                  <p className="mt-2 text-muted">Juzuk ini dikira lengkap hanya apabila setiap ayatnya telah diterbitkan selepas semakan.</p>
                </div>
              )}
            </div>
          </section>
        </div>
        <nav aria-label="Juzuk bersebelahan" className="mt-16 flex justify-between border-t border-line pt-6 text-sm">
          {j.number > 1 ? <Link href={`/quran/juz/${j.number - 1}`} className="hover:underline">← Juzuk {j.number - 1}</Link> : <span />}
          {j.number < 30 ? <Link href={`/quran/juz/${j.number + 1}`} className="hover:underline">Juzuk {j.number + 1} →</Link> : <span />}
        </nav>
      </div>
    </>
  );
}
