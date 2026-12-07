"use client";

import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, orderBy, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Card, Empty, ErrorNote, Field, PageHead, Pill, useAction, useCollection } from "@/components/studio/ui";
import { RESEARCH_CATEGORIES, RESEARCH_STATUSES, RESEARCH_STATUS_LABELS, researchIssues, type ResearchItem } from "@/lib/cms/model";
import { seedResearch } from "@/lib/cms/seed";
import { fromCsv, usePublish } from "../shell";

type Row = ResearchItem & { id: string };
type Form = Omit<ResearchItem, "authors" | "keywords" | "collaborators" | "order"> & { authors: string; keywords: string; collaborators: string; order: string };

const blank: Form = {
  title: "", authors: "Abdul Muhaimin bin Abirerah", abstract: "", keywords: "", year: "", status: "ongoing",
  category: RESEARCH_CATEGORIES[0], venue: "", doi: "", url: "", collaborators: "", visibility: "public", order: "10",
};
const toForm = (r: Row): Form => ({ ...r, authors: r.authors.join(", "), keywords: r.keywords.join(", "), collaborators: r.collaborators.join(", "), order: String(r.order ?? 10) });
const fromForm = (f: Form): ResearchItem => ({
  ...f, title: f.title.trim(), abstract: f.abstract.trim(), venue: f.venue.trim(), doi: f.doi.trim(), url: f.url.trim(), year: f.year.trim(),
  authors: fromCsv(f.authors), keywords: fromCsv(f.keywords), collaborators: fromCsv(f.collaborators), order: Number(f.order) || 0,
});

export default function ResearchAdmin() {
  const [rows, error] = useCollection<ResearchItem>("research", orderBy("order"));
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [f, setF] = useState<Form>(blank);
  const act = useAction();
  const pub = usePublish();

  const issues = editing ? researchIssues(fromForm(f)) : [];
  const up = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function save() {
    const data = fromForm(f);
    const ok = await act.run(async () => {
      if (issues.length) throw new Error(issues.join(" "));
      if (editing === "new") await addDoc(collection(db(), "research"), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      else if (editing) await setDoc(doc(db(), "research", editing), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    });
    if (ok) {
      setEditing(null);
      await pub.publish(["research"]);
    }
  }

  async function importSeed() {
    const ok = await act.run(async () => {
      const b = writeBatch(db());
      for (const { id, ...r } of seedResearch()) b.set(doc(db(), "research", id), { ...r, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      await b.commit();
    });
    if (ok) await pub.publish(["research"]);
  }

  return (
    <div className="space-y-8">
      <PageHead eyebrow="Hab Penyelidikan" title="Rekod penyelidikan" lead="Tesis, artikel, prosiding, projek dan geran. Rekod 'Awam' dipaparkan di /research. DOI hanya untuk kerja yang diterima atau diterbitkan.">
        <button className="btn-primary" onClick={() => { setF(blank); setEditing("new"); }}>Tambah rekod</button>
      </PageHead>
      <ErrorNote error={error || act.error} />
      {pub.note && <p className="rounded-xl border border-gold/40 p-3 text-sm">{pub.note}</p>}

      {editing && (
        <Card>
          <h2 className="font-serif text-2xl">{editing === "new" ? "Rekod baharu" : "Sunting rekod"}</h2>
          <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="sm:col-span-2"><Field label="Tajuk"><input required className="input" value={f.title} onChange={up("title")} /></Field></div>
            <Field label="Status">
              <select className="input" value={f.status} onChange={up("status")}>{RESEARCH_STATUSES.map((s) => <option key={s} value={s}>{RESEARCH_STATUS_LABELS[s]}</option>)}</select>
            </Field>
            <Field label="Kategori">
              <select className="input" value={f.category} onChange={up("category")}>{RESEARCH_CATEGORIES.map((s) => <option key={s}>{s}</option>)}</select>
            </Field>
            <Field label="Pengarang" hint="Dipisahkan dengan koma, mengikut susunan sebenar."><input className="input" value={f.authors} onChange={up("authors")} /></Field>
            <Field label="Tahun"><input className="input" inputMode="numeric" placeholder="2026" value={f.year} onChange={up("year")} /></Field>
            <Field label="Venue / institusi" hint="Nama jurnal, persidangan atau universiti — seperti dalam rekod sebenar."><input className="input" value={f.venue} onChange={up("venue")} /></Field>
            <Field label="DOI" hint="Hanya DOI sebenar. Contoh: 10.1234/abcd"><input className="input" value={f.doi} onChange={up("doi")} /></Field>
            <Field label="Pautan (https)"><input className="input" value={f.url} onChange={up("url")} /></Field>
            <Field label="Kata kunci" hint="Dipisahkan dengan koma."><input className="input" value={f.keywords} onChange={up("keywords")} /></Field>
            <Field label="Kolaborator" hint="Dipisahkan dengan koma."><input className="input" value={f.collaborators} onChange={up("collaborators")} /></Field>
            <Field label="Keterlihatan">
              <select className="input" value={f.visibility} onChange={up("visibility")}><option value="public">Awam</option><option value="private">Peribadi (CMS sahaja)</option></select>
            </Field>
            <Field label="Susunan paparan" hint="Nombor kecil dipaparkan dahulu."><input type="number" className="input" value={f.order} onChange={up("order")} /></Field>
            <div className="sm:col-span-2"><Field label="Abstrak"><textarea rows={6} className="input" value={f.abstract} onChange={up("abstract")} /></Field></div>
            {issues.length > 0 && <ul className="text-sm text-red-700 sm:col-span-2 dark:text-red-300">{issues.map((i) => <li key={i}>✕ {i}</li>)}</ul>}
            <div className="flex gap-2 sm:col-span-2">
              <button className="btn-primary" disabled={act.busy || issues.length > 0}>{act.busy ? "Menyimpan…" : "Simpan"}</button>
              <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Batal</button>
            </div>
          </form>
        </Card>
      )}

      {rows?.length === 0 && (
        <Empty>
          Belum ada rekod dalam CMS. Laman awam sedang memaparkan dua tesis daripada data asas.{" "}
          <button className="underline" disabled={act.busy} onClick={importSeed}>Import dua rekod asas</button>
        </Empty>
      )}
      <ul className="space-y-3">
        {rows?.map((r) => (
          <li key={r.id}>
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted">{r.category} · {r.year || "tiada tahun"}</p>
                  <p className="mt-1 font-serif text-xl">{r.title}</p>
                  <p className="mt-1 text-sm text-muted">{r.authors.join(", ")}{r.venue ? ` — ${r.venue}` : ""}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Pill tone={r.status === "published" ? "ok" : "neutral"}>{RESEARCH_STATUS_LABELS[r.status]}</Pill>
                  <Pill tone={r.visibility === "public" ? "ok" : "warn"}>{r.visibility === "public" ? "Awam" : "Peribadi"}</Pill>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button className="btn-sm" onClick={() => { setF(toForm(r)); setEditing(r.id); }}>Sunting</button>
                <button
                  className="btn-sm"
                  disabled={act.busy}
                  onClick={async () => {
                    if (!confirm(`Padam "${r.title}"? Tindakan ini tidak boleh dibatalkan.`)) return;
                    if (await act.run(() => deleteDoc(doc(db(), "research", r.id)))) await pub.publish(["research"]);
                  }}
                >
                  Padam
                </button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
