"use client";

import Link from "next/link";
import { where } from "firebase/firestore";
import { Card, PageHead, useCollection } from "@/components/studio/ui";
import { useCms } from "./shell";

export default function CmsHome() {
  const { admin } = useCms();
  const [research] = useCollection("research");
  const [drafts] = useCollection("articles", where("status", "==", "draft"));
  const [published] = useCollection("articles", where("status", "==", "published"));
  return (
    <div className="space-y-8">
      <PageHead eyebrow="BENABI CMS" title="Ringkasan kandungan" lead="Kandungan di sini dipaparkan di laman awam selepas disimpan. Hanya masukkan maklumat yang telah disahkan." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Rekod penyelidikan" value={research?.length} href="/admin/cms/research" />
        <Stat label="Artikel diterbitkan" value={published?.length} href="/admin/cms/articles" />
        <Stat label="Draf artikel" value={drafts?.length} href="/admin/cms/articles" />
        {admin && <NewInquiries />}
      </div>
      <Card>
        <h2 className="font-serif text-2xl">Prinsip integriti</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
          <li>Jangan masukkan kelayakan, jawatan, anugerah, DOI atau penerbitan yang belum disahkan.</li>
          <li>Gelaran Dr./Prof. hanya selepas kelayakan benar-benar diperoleh.</li>
          <li>Gambar pengasas mesti gambar sebenar — tidak diubah dengan AI.</li>
          <li>Pautan profil (LinkedIn, ORCID, ResearchGate, Scholar) hanya jika akaun itu milik pengasas. Medan kosong disembunyikan.</li>
        </ul>
      </Card>
    </div>
  );
}

function NewInquiries() {
  const [rows] = useCollection("inquiries", where("status", "==", "new"));
  return <Stat label="Pertanyaan baharu" value={rows?.length} href="/admin/cms/inquiries" />;
}

function Stat({ label, value, href }: { label: string; value?: number; href: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-line bg-surface p-5 hover:border-gold/60">
      <p className="font-serif text-4xl">{value ?? "–"}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </Link>
  );
}
