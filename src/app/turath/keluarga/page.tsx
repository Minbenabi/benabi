import type { Metadata } from "next";
import Link from "next/link";
import { SectionHead } from "@/components/brand";
import { FamilyGrid } from "@/components/comics/family-grid";

export const metadata: Metadata = { title: "Kenali Keluarga BENABI" };

export default function Keluarga() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <Link href="/turath" className="text-sm text-muted hover:text-fg">← Komik Turath</Link>
      <div className="mt-6">
        <SectionHead
          eyebrow="BENABI Comic Universe"
          title="Kenali Keluarga BENABI"
          lead="Baba, Mama, Maryam, Sofiya dan Syaima — keluarga fiksyen yang membawa hikmah turath ke dalam kehidupan seharian di era AI dan dunia digital."
        />
      </div>
      <div className="mt-14"><FamilyGrid detailed /></div>
      <div className="mt-16 grid gap-6 border-t border-line pt-10 text-sm text-muted md:grid-cols-2">
        <p>
          Baba sentiasa tampil dengan <span className="text-fg">songkok hitam dan baju batik Malaysia premium</span> — identiti seorang pendidik
          Muslim Malaysia. Corak dan warna batiknya berubah mengikut babak.
        </p>
        <p>
          Watak-watak ini fiksyen yang diinspirasikan oleh keluarga pengasas. Umur yang dipaparkan ialah umur kanon watak pada permulaan
          BENABI Comic Universe. Tiada maklumat peribadi ahli keluarga sebenar dipaparkan.
        </p>
      </div>
    </section>
  );
}
