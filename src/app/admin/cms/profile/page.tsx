"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase/client";
import { Card, ErrorNote, Field, PageHead, Pill, useAction } from "@/components/studio/ui";
import { isEmail, isSafeUrl, type AcademicItem, type AwardItem, type ExperienceItem, type FounderProfile } from "@/lib/cms/model";
import { seedProfile } from "@/lib/cms/seed";
import { fromLines, toLines, useCms, usePublish } from "../shell";

/* "a | b | c" line formats keep list editing simple and diff-friendly. */
const split = (l: string) => l.split("|").map((x) => x.trim());
const academicToText = (xs: AcademicItem[]) => xs.map((a) => [a.title, a.inst, a.year ?? "", a.status ?? "", a.note ?? ""].join(" | ").replace(/( \| )+$/, "")).join("\n");
const textToAcademic = (s: string): AcademicItem[] =>
  fromLines(s).map((l) => {
    const [title, inst = "", year = "", status = "", note = ""] = split(l);
    return { title, inst, ...(year && { year }), ...(status && { status }), ...(note && { note }) };
  });
const expToText = (xs: ExperienceItem[]) => xs.map((e) => [e.role, e.org ?? "", e.period ?? "", e.note ?? ""].join(" | ").replace(/( \| )+$/, "")).join("\n");
const textToExp = (s: string): ExperienceItem[] =>
  fromLines(s).map((l) => {
    const [role, org = "", period = "", note = ""] = split(l);
    return { role, ...(org && { org }), ...(period && { period }), ...(note && { note }) };
  });
const awardsToText = (xs: AwardItem[]) => xs.map((a) => [a.title, a.by ?? "", a.year ?? ""].join(" | ").replace(/( \| )+$/, "")).join("\n");
const textToAwards = (s: string): AwardItem[] =>
  fromLines(s).map((l) => {
    const [title, by = "", year = ""] = split(l);
    return { title, ...(by && { by }), ...(year && { year }) };
  });

type Form = {
  name: string; positioning: string; focusMs: string; bioMs: string; bioEn: string;
  professional: string; teaching: string; leadership: string; academic: string; awards: string;
  email: string; linkedin: string; orcid: string; researchgate: string; scholar: string;
};

const toForm = (p: FounderProfile): Form => ({
  name: p.name, positioning: p.positioning, focusMs: p.focusMs, bioMs: p.bioMs, bioEn: p.bioEn,
  professional: toLines(p.professional), teaching: expToText(p.teaching), leadership: expToText(p.leadership),
  academic: academicToText(p.academic), awards: awardsToText(p.awards),
  ...p.links,
});

export default function ProfileEditor() {
  const { admin } = useCms();
  const [saved, setSaved] = useState<FounderProfile | null>(null);
  const [exists, setExists] = useState<boolean | null>(null);
  const [f, setF] = useState<Form | null>(null);
  const act = useAction();
  const pub = usePublish();

  useEffect(() => {
    getDoc(doc(db(), "profile", "founder")).then((s) => {
      const p = s.exists() ? { ...seedProfile(), ...(s.data() as Partial<FounderProfile>) } : seedProfile();
      setExists(s.exists());
      setSaved(p);
      setF(toForm(p));
    });
  }, []);

  if (!admin) return <p className="text-muted">Hanya pengasas atau admin boleh menyunting profil.</p>;
  if (!f || !saved) return <p className="text-muted">Memuatkan profil…</p>;

  const up = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const linkErrors = (["linkedin", "orcid", "researchgate", "scholar"] as const).filter((k) => f[k] && !isSafeUrl(f[k]));
  const emailError = f.email && !isEmail(f.email);

  async function save(extra: Partial<FounderProfile> = {}) {
    if (!f || !saved) return;
    const profile: FounderProfile = {
      name: f.name.trim(), positioning: f.positioning.trim(), focusMs: f.focusMs.trim(), bioMs: f.bioMs.trim(), bioEn: f.bioEn.trim(),
      photoUrl: saved.photoUrl, cvUrl: saved.cvUrl,
      professional: fromLines(f.professional), teaching: textToExp(f.teaching), leadership: textToExp(f.leadership),
      academic: textToAcademic(f.academic), awards: textToAwards(f.awards),
      links: { email: f.email.trim(), linkedin: f.linkedin.trim(), orcid: f.orcid.trim(), researchgate: f.researchgate.trim(), scholar: f.scholar.trim() },
      ...extra,
    };
    const ok = await act.run(async () => {
      if (!profile.name) throw new Error("Nama diperlukan.");
      if (linkErrors.length) throw new Error("Pautan profil mesti bermula dengan https://");
      if (emailError) throw new Error("E-mel tidak sah.");
      await setDoc(doc(db(), "profile", "founder"), { ...profile, updatedAt: serverTimestamp() });
    });
    if (ok) {
      setSaved(profile);
      setExists(true);
      await pub.publish(["profile"]);
    }
  }

  return (
    <div className="space-y-8">
      <PageHead eyebrow="Profil Pengasas" title="CV & Profil Akademik" lead="Dipaparkan di /portfolio (BM) dan /academic-profile (EN). Medan kosong disembunyikan secara automatik.">
        {exists === false ? <Pill tone="warn">Belum disimpan — data asas dari site.ts</Pill> : <Pill tone="ok">Dalam CMS</Pill>}
      </PageHead>
      <ErrorNote error={act.error} />
      {pub.note && <p className="rounded-xl border border-gold/40 p-3 text-sm">{pub.note}</p>}

      <PhotoAndCv saved={saved} onChange={(extra) => save(extra)} />

      <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Card>
          <h2 className="font-serif text-2xl">Identiti</h2>
          <div className="mt-5 grid gap-4">
            <Field label="Nama penuh" hint="Tanpa gelaran Dr./Prof. sehingga kelayakan diperoleh."><input required className="input" value={f.name} onChange={up("name")} /></Field>
            <Field label="Positioning (English)"><textarea rows={2} className="input" value={f.positioning} onChange={up("positioning")} /></Field>
            <Field label="Fokus (Bahasa Melayu)"><textarea rows={2} className="input" value={f.focusMs} onChange={up("focusMs")} /></Field>
            <Field label="Biografi (Bahasa Melayu)" hint="Perenggan dipisahkan dengan baris kosong."><textarea rows={6} className="input" value={f.bioMs} onChange={up("bioMs")} /></Field>
            <Field label="Biography (English)"><textarea rows={6} className="input" value={f.bioEn} onChange={up("bioEn")} /></Field>
          </div>
        </Card>

        <Card>
          <h2 className="font-serif text-2xl">Kelayakan & pengalaman</h2>
          <p className="mt-1 text-sm text-muted">Satu item setiap baris. Pisahkan lajur dengan <code>|</code>.</p>
          <div className="mt-5 grid gap-4">
            <Field label="Kelayakan akademik" hint="Kelayakan | Institusi | Tahun | Status | Nota"><textarea rows={7} className="input font-mono text-xs" value={f.academic} onChange={up("academic")} /></Field>
            <Field label="Jawatan & peranan profesional" hint="Satu jawatan setiap baris."><textarea rows={8} className="input" value={f.professional} onChange={up("professional")} /></Field>
            <Field label="Pengalaman mengajar" hint="Peranan | Organisasi | Tempoh | Nota"><textarea rows={4} className="input font-mono text-xs" value={f.teaching} onChange={up("teaching")} /></Field>
            <Field label="Kepimpinan & khidmat masyarakat" hint="Peranan | Organisasi | Tempoh | Nota"><textarea rows={4} className="input font-mono text-xs" value={f.leadership} onChange={up("leadership")} /></Field>
            <Field label="Anugerah" hint="Anugerah | Pemberi | Tahun — hanya yang telah diterima."><textarea rows={3} className="input font-mono text-xs" value={f.awards} onChange={up("awards")} /></Field>
          </div>
        </Card>

        <Card>
          <h2 className="font-serif text-2xl">Pautan profesional</h2>
          <p className="mt-1 text-sm text-muted">Isi hanya akaun yang dimiliki pengasas. Kosong = tidak dipaparkan.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="E-mel profesional"><input type="email" className="input" value={f.email} onChange={up("email")} /></Field>
            <Field label="LinkedIn"><input className="input" placeholder="https://www.linkedin.com/in/…" value={f.linkedin} onChange={up("linkedin")} /></Field>
            <Field label="ORCID"><input className="input" placeholder="https://orcid.org/…" value={f.orcid} onChange={up("orcid")} /></Field>
            <Field label="ResearchGate"><input className="input" placeholder="https://www.researchgate.net/profile/…" value={f.researchgate} onChange={up("researchgate")} /></Field>
            <Field label="Google Scholar"><input className="input" placeholder="https://scholar.google.com/citations?user=…" value={f.scholar} onChange={up("scholar")} /></Field>
          </div>
          {(linkErrors.length > 0 || emailError) && <p className="mt-3 text-sm text-red-700 dark:text-red-300">Semak: {[...linkErrors, emailError ? "email" : ""].filter(Boolean).join(", ")}</p>}
        </Card>

        <div className="sticky bottom-4 flex justify-end">
          <button className="btn-primary shadow-lg" disabled={act.busy}>{act.busy ? "Menyimpan…" : "Simpan & terbitkan profil"}</button>
        </div>
      </form>
    </div>
  );
}

function PhotoAndCv({ saved, onChange }: { saved: FounderProfile; onChange: (extra: Partial<FounderProfile>) => Promise<void> }) {
  const act = useAction();
  const [confirmReal, setConfirmReal] = useState(false);

  async function upload(file: File, kind: "photo" | "cv") {
    await act.run(async () => {
      if (kind === "photo") {
        if (!confirmReal) throw new Error("Sila sahkan bahawa ini gambar sebenar pengasas yang tidak diubah dengan AI.");
        if (!file.type.startsWith("image/")) throw new Error("Fail mesti imej.");
        if (file.size > 10 * 1024 * 1024) throw new Error("Saiz maksimum 10 MB.");
      } else {
        if (file.type !== "application/pdf") throw new Error("CV mesti fail PDF.");
      }
      const ext = kind === "photo" ? file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg" : "pdf";
      const path = kind === "photo" ? `public/founder/photo-${Date.now()}.${ext}` : `documents/public/cv-${Date.now()}.pdf`;
      const r = ref(storage(), path);
      await uploadBytes(r, file, { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" });
      const url = await getDownloadURL(r);
      await onChange(kind === "photo" ? { photoUrl: url } : { cvUrl: url });
    });
  }

  return (
    <Card>
      <h2 className="font-serif text-2xl">Gambar & CV</h2>
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <div>
          <p className="text-sm font-medium">Gambar pengasas</p>
          {saved.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={saved.photoUrl} alt="Gambar pengasas" className="mt-3 aspect-[4/5] w-40 rounded-xl border border-line object-cover" />
          ) : (
            <p className="mt-2 text-sm text-muted">Belum dimuat naik — laman awam memaparkan bingkai monogram.</p>
          )}
          <label className="mt-4 flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={confirmReal} onChange={(e) => setConfirmReal(e.target.checked)} />
            <span>Saya mengesahkan ini gambar sebenar pengasas dan tidak diubah atau dijana menggunakan AI.</span>
          </label>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="input mt-3" disabled={act.busy} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "photo")} />
          {saved.photoUrl && <button type="button" className="btn-sm mt-3" disabled={act.busy} onClick={() => act.run(() => onChange({ photoUrl: null }))}>Buang gambar dari profil</button>}
        </div>
        <div>
          <p className="text-sm font-medium">CV akademik (PDF awam)</p>
          {saved.cvUrl ? (
            <a href={saved.cvUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm underline">Lihat CV semasa</a>
          ) : (
            <p className="mt-2 text-sm text-muted">Belum ada — butang muat turun CV disembunyikan.</p>
          )}
          <input type="file" accept="application/pdf" className="input mt-4" disabled={act.busy} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "cv")} />
          {saved.cvUrl && <button type="button" className="btn-sm mt-3" disabled={act.busy} onClick={() => act.run(() => onChange({ cvUrl: null }))}>Buang CV dari profil</button>}
          <p className="mt-3 text-xs text-muted">Jangan sertakan nombor kad pengenalan, alamat rumah atau maklumat bank dalam CV awam.</p>
        </div>
      </div>
      <ErrorNote error={act.error} />
    </Card>
  );
}
