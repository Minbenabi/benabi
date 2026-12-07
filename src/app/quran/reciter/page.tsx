import type { Metadata } from "next";
import Link from "next/link";
import { QuranBand } from "@/components/quran/ui";
import { getProfile } from "@/lib/cms/data";
import { RECITER_NAME } from "@/lib/quran/model";

export const metadata: Metadata = {
  title: `Qari — ${RECITER_NAME}`,
  description: `Tentang ${RECITER_NAME} dan prinsip rakaman BENABI QURAN.`,
  alternates: { canonical: "/quran/reciter" },
};

// Only verified facts from the founder's profile. No titles, certification or recognition claims.
const QURAN_KEYWORDS = /hafaz|tahfiz|quran|imam/i;

export default async function ReciterPage() {
  const { profile: p } = await getProfile();
  const background = [
    ...p.academic.filter((a) => QURAN_KEYWORDS.test(a.title + " " + a.inst)).map((a) => [a.title, a.inst].filter(Boolean).join(" — ")),
    ...p.professional.filter((r) => QURAN_KEYWORDS.test(r)),
  ];
  return (
    <>
      <QuranBand current="/quran/reciter">
        <div className="grid gap-12 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-5">
            <div className="aspect-[4/5] max-w-sm overflow-hidden bg-forest">
              {p.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.photoUrl} alt={p.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center font-serif text-7xl text-gold/80" aria-hidden>AM</div>
              )}
            </div>
          </div>
          <div className="md:col-span-7 md:pt-10">
            <p className="text-[0.7rem] tracking-[0.2em] text-ivory/55 uppercase">Qari</p>
            <h1 className="mt-4 font-serif text-4xl sm:text-5xl">{p.name}</h1>
            <p className="mt-5 max-w-xl text-ivory/70">{p.focusMs}</p>
            {background.length > 0 && (
              <ul className="mt-10 divide-y divide-ivory/10 border-y border-ivory/10">
                {background.map((b) => <li key={b} className="py-3 text-sm">{b}</li>)}
              </ul>
            )}
            <Link href="/portfolio" className="mt-8 inline-block text-sm underline decoration-ivory/30 underline-offset-4 hover:decoration-gold">Profil penuh</Link>
          </div>
        </div>
      </QuranBand>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <h2 className="font-serif text-3xl md:col-span-4">Prinsip rakaman</h2>
          <ol className="space-y-6 md:col-span-8">
            {[
              ["Suara asli sahaja", "Setiap rakaman ialah bacaan sebenar pengasas. Tiada suara sintetik, klon suara atau bacaan qari lain."],
              ["Disemak sebelum diterbitkan", "Setiap fail melalui semakan audio dan semakan tajwid sebelum dipaparkan kepada umum."],
              ["Tiada tambahan", "Tiada muzik, kesan bunyi atau pemprosesan berlebihan. Rakaman induk disimpan secara peribadi."],
              ["Kemajuan yang jujur", "Status 30 juzuk dikira daripada rakaman yang benar-benar diterbitkan, bukan sasaran."],
            ].map(([t, b], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr] border-b border-line pb-6">
                <span className="font-serif text-xl text-muted">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-medium">{t}</p>
                  <p className="mt-1 text-muted">{b}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
