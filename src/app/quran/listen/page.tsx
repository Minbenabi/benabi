import type { Metadata } from "next";
import Link from "next/link";
import { ContinueListening } from "@/components/quran/player";
import { QuranBand, SourceNotice, TrackList } from "@/components/quran/ui";
import { getQuranLibrary } from "@/lib/quran/data";
import { formatTime, RECITER_NAME } from "@/lib/quran/model";

export const metadata: Metadata = {
  title: "Dengar — BENABI QURAN",
  description: `Senarai main semua rakaman bacaan al-Quran oleh ${RECITER_NAME} yang telah diterbitkan.`,
  alternates: { canonical: "/quran/listen" },
};

export default async function ListenPage() {
  const lib = await getQuranLibrary();
  const total = lib.tracks.reduce((a, t) => a + t.durationSec, 0);
  return (
    <>
      <QuranBand current="/quran/listen">
        <div className="grid gap-10 py-14 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            <h1 className="font-serif text-5xl">Dengar</h1>
            <p className="mt-4 max-w-lg text-ivory/70">
              Semua rakaman yang telah diterbitkan, mengikut susunan mushaf.
              {lib.tracks.length > 0 && ` ${lib.tracks.length} trek · ${formatTime(total)}.`}
            </p>
          </div>
          <div className="md:col-span-5 md:border-l md:border-ivory/10 md:pl-10">
            <ContinueListening />
          </div>
        </div>
      </QuranBand>
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <SourceNotice lib={lib} />
        {lib.tracks.length ? (
          <TrackList tracks={lib.tracks} queue={lib.tracks} />
        ) : (
          <div className="border-y border-line py-16">
            <p className="font-serif text-2xl">Belum ada rakaman diterbitkan</p>
            <p className="mt-2 max-w-xl text-muted">Rakaman pertama sedang melalui semakan. <Link href="/quran" className="underline underline-offset-4">Lihat indeks surah</Link>.</p>
          </div>
        )}
        <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted">
          Sejarah pendengaran, kegemaran dan kedudukan terakhir disimpan pada peranti ini sahaja (localStorage). Main balik di latar belakang atau
          pada skrin kunci bergantung kepada pelayar dan sistem operasi anda.
        </p>
      </div>
    </>
  );
}
