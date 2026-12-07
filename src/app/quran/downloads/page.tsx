import type { Metadata } from "next";
import { QuranBand, TrackList } from "@/components/quran/ui";
import { getQuranLibrary } from "@/lib/quran/data";

export const metadata: Metadata = {
  title: "Muat turun — BENABI QURAN",
  description: "Maklumat muat turun rakaman bacaan al-Quran BENABI.",
  alternates: { canonical: "/quran/downloads" },
};

export default async function DownloadsPage() {
  const lib = await getQuranLibrary();
  const items = lib.settings.downloadsEnabled ? lib.tracks.filter((t) => t.downloadable) : [];
  return (
    <>
      <QuranBand current="/quran/downloads">
        <div className="py-14 md:py-20">
          <h1 className="font-serif text-5xl">Muat turun</h1>
          <p className="mt-4 max-w-xl text-ivory/70">
            {lib.settings.downloadsEnabled ? "Rakaman yang dibenarkan untuk dimuat turun bagi kegunaan peribadi." : "Muat turun belum dibuka."}
          </p>
        </div>
      </QuranBand>
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        {items.length ? (
          <TrackList tracks={items} queue={items} />
        ) : (
          <div className="border-y border-line py-12">
            <p className="font-serif text-2xl">Tiada fail untuk dimuat turun buat masa ini</p>
            <p className="mt-2 max-w-xl text-muted">
              Semua rakaman yang diterbitkan boleh didengar secara percuma di laman ini. Pilihan muat turun akan diumumkan di sini apabila dibuka.
            </p>
          </div>
        )}
        <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted">
          Nota: audio yang distrim melalui pelayar web secara teknikalnya boleh disimpan oleh pengguna. Rakaman ini dikongsi untuk manfaat umum;
          sila jangan mengubah suai, menjual atau menisbahkannya kepada qari lain.
        </p>
      </div>
    </>
  );
}
