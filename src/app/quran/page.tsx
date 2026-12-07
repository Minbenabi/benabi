import type { Metadata } from "next";
import Link from "next/link";
import { ContinueListening } from "@/components/quran/player";
import { QuranBand, SourceNotice, TrackList } from "@/components/quran/ui";
import { getQuranLibrary } from "@/lib/quran/data";
import { RECITER_NAME, TOTAL_VERSES } from "@/lib/quran/model";
import { IndexBrowser } from "./index-browser";

export const metadata: Metadata = {
  title: "BENABI QURAN — Bacaan al-Quran",
  description: `Rakaman bacaan al-Quran oleh ${RECITER_NAME}. Dengar mengikut surah atau juzuk, percuma tanpa pendaftaran.`,
  alternates: { canonical: "/quran" },
  openGraph: { title: "BENABI QURAN", description: `Rakaman bacaan al-Quran oleh ${RECITER_NAME}.`, url: "/quran" },
};

const nf = new Intl.NumberFormat("ms-MY");

export default async function QuranHome() {
  const lib = await getQuranLibrary();
  const c = lib.coverage;
  const featured = lib.tracks.slice(0, 6);
  return (
    <>
      <QuranBand current="/quran">
        <div className="grid gap-12 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-7">
            <p lang="ar" dir="rtl" className="arabic text-right text-6xl leading-tight text-gold sm:text-7xl md:text-left">القرآن الكريم</p>
            <h1 className="mt-8 font-serif text-3xl leading-snug sm:text-4xl">
              Rakaman bacaan 30 juzuk oleh {RECITER_NAME}
            </h1>
            <p className="mt-5 max-w-xl text-ivory/70">
              Bacaan asli pengasas BENABI — dirakam, disemak dari segi audio dan tajwid, kemudian diterbitkan sedikit demi sedikit.
              Dengar secara percuma, tanpa pendaftaran dan tanpa iklan.
            </p>
          </div>
          <div className="md:col-span-5 md:border-l md:border-ivory/10 md:pl-10">
            {/* Real progress, computed from published recordings. Never a target presented as fact. */}
            <p className="text-[0.7rem] tracking-[0.2em] text-ivory/55 uppercase">Kemajuan penerbitan</p>
            <p className="mt-4 font-serif text-5xl tabular-nums">
              {c.completeJuz}<span className="text-2xl text-ivory/50"> / 30 juzuk</span>
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-y-3 text-sm">
              <dt className="text-ivory/55">Surah lengkap</dt>
              <dd className="tabular-nums">{c.completeSurahs} / 114</dd>
              <dt className="text-ivory/55">Ayat diterbitkan</dt>
              <dd className="tabular-nums">{nf.format(c.publishedVerses)} / {nf.format(TOTAL_VERSES)}</dd>
            </dl>
            <div className="mt-5 h-px bg-ivory/15">
              <div className="h-px bg-gold" style={{ width: `${(c.publishedVerses / TOTAL_VERSES) * 100}%` }} />
            </div>
            {c.publishedVerses === 0 && (
              <p className="mt-5 text-sm text-ivory/60">Rakaman pertama sedang disediakan. Halaman ini akan dikemas kini apabila bacaan diterbitkan.</p>
            )}
            <div className="mt-8 border-t border-ivory/10 pt-6">
              <ContinueListening />
            </div>
          </div>
        </div>
      </QuranBand>

      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <SourceNotice lib={lib} />
        {featured.length > 0 && (
          <section className="mb-16" aria-labelledby="baru">
            <div className="flex items-baseline justify-between">
              <h2 id="baru" className="font-serif text-3xl">Rakaman tersedia</h2>
              <Link href="/quran/listen" className="text-sm underline decoration-line underline-offset-4 hover:decoration-fg">Dengar semua</Link>
            </div>
            <div className="mt-6"><TrackList tracks={featured} queue={lib.tracks} /></div>
          </section>
        )}
        <section aria-labelledby="indeks">
          <h2 id="indeks" className="sr-only">Indeks surah dan juzuk</h2>
          <IndexBrowser surahRows={c.surahs} juzRows={c.juz} />
        </section>
        <p className="mt-12 max-w-2xl text-xs leading-relaxed text-muted">
          Metadata surah (nama, bilangan ayat, Makkiyyah/Madaniyyah, sempadan juzuk) daripada api.quran.com v4, disahkan: 114 surah, 6,236 ayat, 30 juzuk.
          Pengelasan Makkiyyah/Madaniyyah mengikut sumber tersebut; sebahagian surah mempunyai khilaf ulama.
        </p>
      </div>
    </>
  );
}
