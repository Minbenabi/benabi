import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminHome() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
      <p className="eyebrow">Admin</p>
      <h1 className="mt-3 font-serif text-5xl">Papan Pemuka BENABI</h1>
      <p className="mt-4 text-muted">Akses terhad kepada peranan yang ditetapkan melalui Firebase Custom Claims.</p>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        <li className="flex items-center justify-between gap-4 py-5">
          <div>
            <p className="font-serif text-2xl">Quran Audio Studio</p>
            <p className="text-sm text-muted">Rakaman 30 juzuk — muat naik, segmen ayat, semakan audio & tajwid, penerbitan.</p>
          </div>
          <Link href="/admin/quran-studio" className="btn-primary">Buka</Link>
        </li>
        <li className="flex items-center justify-between py-5">
          <div>
            <p className="font-serif text-2xl">Comic Studio</p>
            <p className="text-sm text-muted">BENABI Comic Universe — watak, batik Baba, turath, produksi episod.</p>
          </div>
          <Link href="/admin/comic-studio" className="btn-primary">Buka</Link>
        </li>
        <li className="flex items-center justify-between gap-4 py-5">
          <div>
            <p className="font-serif text-2xl">CMS Laman</p>
            <p className="text-sm text-muted">Profil pengasas & CV, Hab Penyelidikan, artikel, pertanyaan kerjasama.</p>
          </div>
          <Link href="/admin/cms" className="btn-primary">Buka</Link>
        </li>
      </ul>
    </section>
  );
}
