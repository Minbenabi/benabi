import type { Metadata } from "next";
import Link from "next/link";
import { GeometricPattern, SectionHead, StatusBadge } from "@/components/brand";
import { FamilyGrid } from "@/components/comics/family-grid";
import { AYYUHAL_WALAD_EPISODE_PROPOSALS, SERIES_PROPOSALS, TURATH_SOURCE_PROPOSALS } from "@/lib/comics/canon";

export const metadata: Metadata = {
  title: "Komik Turath — BENABI Comic Universe",
  description:
    "Terokai hikmah al-Quran, al-Sunnah dan warisan ulama melalui pengembaraan keluarga BENABI dalam menghadapi kehidupan moden, kecerdasan buatan dan dunia digital.",
};

export default function TurathHome() {
  return (
    <>
      <section className="relative overflow-hidden bg-emerald-deep text-ivory">
        <GeometricPattern id="geo-turath-hero" className="text-gold opacity-[0.07]" />
        <div className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
          <p className="eyebrow !text-gold">BENABI Comic Universe</p>
          <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-[1.05] font-medium text-balance sm:text-6xl lg:text-7xl">
            Khazanah Turath, Bahasa Generasi Muda
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-ivory/75">
            Terokai hikmah al-Quran, al-Sunnah dan warisan ulama melalui pengembaraan keluarga BENABI dalam menghadapi kehidupan
            moden, kecerdasan buatan dan dunia digital.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/turath/keluarga" className="btn-primary !bg-gold !text-navy hover:!bg-[#e6cf98]">Kenali Keluarga BENABI</Link>
            <span className="rounded-full border border-gold/40 px-4 py-2 text-xs tracking-wider text-gold uppercase">Dalam produksi · belum ada episod diterbitkan</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <SectionHead
          eyebrow="Keluarga BENABI"
          title="Lima watak, satu keluarga, banyak pengajaran."
          lead="Keluarga Muslim Malaysia yang menjadi medium penyampaian al-Quran, al-Sunnah, hikmah turath dan adab dunia digital. Watak fiksyen yang diinspirasikan oleh keluarga pengasas."
        />
        <div className="mt-12"><FamilyGrid /></div>
      </section>

      <section className="border-y border-line bg-surface py-24">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Siri Perdana · Cadangan</p>
            <h2 className="mt-4 font-serif text-4xl font-medium">Ayyuhal Walad</h2>
            <p className="mt-2 font-serif text-2xl text-gold-deep italic dark:text-gold">Nasihat Imam al-Ghazali untuk Generasi Digital</p>
            <p lang="ar" className="jawi mt-6 text-right text-4xl text-gold-deep dark:text-gold">أيها الولد</p>
            <p className="mt-6 text-muted">
              Setiap episod membezakan teks asal kitab, terjemahan yang disemak, penjelasan editorial dan dialog fiksyen. Tiada
              episod diterbitkan sebelum semakan ilmiah, semakan Jawi dan kelulusan pengasas.
            </p>
          </div>
          <div className="lg:col-span-7">
            <ol className="grid gap-x-8 sm:grid-cols-2">
              {AYYUHAL_WALAD_EPISODE_PROPOSALS.map((t, i) => (
                <li key={t} className="flex items-baseline gap-4 border-b border-line py-3.5">
                  <span className="w-6 font-serif text-gold-deep dark:text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-xs text-muted">Tajuk ialah cadangan adaptasi kontemporari dan bukan tajuk bab asal Ayyuhal Walad.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <SectionHead eyebrow="Siri Komik" title="Sebelas siri dalam perancangan" />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {SERIES_PROPOSALS.map((s, i) => (
            <li key={s.slug} className="bg-bg p-7">
              <div className="flex items-center justify-between">
                <span className="font-serif text-sm text-gold-deep dark:text-gold">Siri {i + 1}</span>
                <StatusBadge status="Cadangan" />
              </div>
              <h3 className="mt-4 font-serif text-2xl">{s.title}</h3>
              <p className="mt-2 text-sm text-muted">{s.focus}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="relative overflow-hidden bg-navy py-24 text-ivory">
        <GeometricPattern id="geo-turath-src" className="text-gold opacity-[0.05]" />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-2">
          <div className="[&_.eyebrow]:!text-gold">
            <SectionHead
              eyebrow="Rumi & Jawi"
              title="Setiap komik dalam dua tulisan."
              lead={<span className="text-ivory/65">Ilustrasi yang sama, lapisan dialog berasingan. Satu pembelian memberi akses kepada edisi Rumi dan Jawi apabila kedua-duanya tersedia. Teks Jawi disemak berpandukan pedoman ejaan DBP.</span>}
            />
          </div>
          <div>
            <p className="eyebrow !text-gold">Sumber Kitab Turath · Cadangan</p>
            <ul className="mt-6 divide-y divide-gold/15 border-y border-gold/15">
              {TURATH_SOURCE_PROPOSALS.map((s) => (
                <li key={s.title} className="flex justify-between gap-4 py-3.5">
                  <span className="font-serif text-lg">{s.title}</span>
                  <span className="text-sm text-ivory/60">{s.author}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-ivory/45">Setiap adaptasi bersumberkan edisi yang dikenal pasti dan melalui semakan ilmiah.</p>
          </div>
        </div>
      </section>
    </>
  );
}
