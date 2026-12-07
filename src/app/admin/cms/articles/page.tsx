"use client";

import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, orderBy, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Card, Empty, ErrorNote, Field, PageHead, Pill, useAction, useCollection } from "@/components/studio/ui";
import { parseBody, readingMinutes, slugify, type Article } from "@/lib/cms/model";
import { fromCsv, usePublish } from "../shell";

type Row = Article & { id: string };
type Form = Omit<Article, "tags" | "publishedAt"> & { tags: string; publishedAt: string | null };
const blank: Form = { title: "", slug: "", excerpt: "", body: "", tags: "", lang: "ms", status: "draft", publishedAt: null };

export default function ArticlesAdmin() {
  const [rows, error] = useCollection<Article>("articles", orderBy("updatedAt", "desc"));
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [f, setF] = useState<Form>(blank);
  const [slugTouched, setSlugTouched] = useState(false);
  const [preview, setPreview] = useState(false);
  const act = useAction();
  const pub = usePublish();

  const slugTaken = !!rows?.some((r) => r.slug === f.slug && r.id !== editing);
  const up = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const v = e.target.value;
    setF((p) => ({ ...p, [k]: v, ...(k === "title" && !slugTouched ? { slug: slugify(v) } : {}) }));
  };

  async function save(status: Article["status"]) {
    const data: Article = {
      title: f.title.trim(),
      slug: slugify(f.slug || f.title),
      excerpt: f.excerpt.trim(),
      body: f.body.trim(),
      tags: fromCsv(f.tags),
      lang: f.lang,
      status,
      // First publication date is kept on later edits.
      publishedAt: status === "published" ? f.publishedAt ?? new Date().toISOString() : f.publishedAt,
    };
    const ok = await act.run(async () => {
      if (!data.title || !data.slug) throw new Error("Tajuk diperlukan.");
      if (slugTaken) throw new Error("Slug sudah digunakan oleh artikel lain.");
      if (status === "published" && data.body.length < 200) throw new Error("Artikel terlalu pendek untuk diterbitkan (minimum 200 aksara).");
      if (editing === "new") await addDoc(collection(db(), "articles"), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      else if (editing) await setDoc(doc(db(), "articles", editing), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    });
    if (ok) {
      setEditing(null);
      await pub.publish(["articles"]);
    }
  }

  return (
    <div className="space-y-8">
      <PageHead eyebrow="Artikel" title="Artikel & Pandangan" lead="Artikel 'Diterbitkan' dipaparkan di /insights. Petikan al-Quran, hadis dan kata-kata ulama mesti disertakan sumber yang disahkan.">
        <button className="btn-primary" onClick={() => { setF(blank); setSlugTouched(false); setPreview(false); setEditing("new"); }}>Tulis artikel</button>
      </PageHead>
      <ErrorNote error={error || act.error} />
      {pub.note && <p className="rounded-xl border border-gold/40 p-3 text-sm">{pub.note}</p>}

      {editing && (
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">{editing === "new" ? "Artikel baharu" : "Sunting artikel"}</h2>
            <button type="button" className="btn-sm" onClick={() => setPreview(!preview)}>{preview ? "Sunting" : "Pratonton"}</button>
          </div>
          {preview ? (
            <article className="mt-6 max-w-2xl">
              <h1 className="font-serif text-4xl">{f.title || "Tanpa tajuk"}</h1>
              <p className="mt-2 text-sm text-muted">{readingMinutes(f.body)} min bacaan</p>
              {parseBody(f.body).map((b, i) =>
                b.kind === "h2" ? <h2 key={i} className="mt-8 font-serif text-2xl">{b.text}</h2>
                : b.kind === "quote" ? <blockquote key={i} className="mt-5 border-l-2 border-gold pl-4 italic">{b.text}</blockquote>
                : <p key={i} className="mt-4 leading-relaxed whitespace-pre-line">{b.text}</p>,
              )}
            </article>
          ) : (
            <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
              <div className="sm:col-span-2"><Field label="Tajuk"><input required className="input" value={f.title} onChange={up("title")} /></Field></div>
              <Field label="Slug (URL)" hint={slugTaken ? "Slug sudah digunakan." : `/insights/${f.slug || "…"}`}>
                <input className="input" value={f.slug} onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: slugify(e.target.value) }); }} />
              </Field>
              <Field label="Bahasa">
                <select className="input" value={f.lang} onChange={up("lang")}><option value="ms">Bahasa Melayu</option><option value="en">English</option></select>
              </Field>
              <div className="sm:col-span-2"><Field label="Ringkasan" hint="1–2 ayat; dipaparkan dalam senarai dan carian."><textarea rows={2} className="input" value={f.excerpt} onChange={up("excerpt")} /></Field></div>
              <div className="sm:col-span-2">
                <Field label="Kandungan" hint="Baris kosong = perenggan baharu. '## ' = subtajuk. '> ' = petikan.">
                  <textarea rows={16} className="input font-mono text-sm" value={f.body} onChange={up("body")} />
                </Field>
              </div>
              <Field label="Tag" hint="Dipisahkan dengan koma."><input className="input" value={f.tags} onChange={up("tags")} /></Field>
            </form>
          )}
          <div className="mt-6 flex flex-wrap gap-2">
            <button className="btn-ghost" disabled={act.busy} onClick={() => save("draft")}>Simpan sebagai draf</button>
            <button className="btn-primary" disabled={act.busy || slugTaken} onClick={() => save("published")}>{f.status === "published" ? "Kemas kini terbitan" : "Terbitkan"}</button>
            <button className="btn-ghost" onClick={() => setEditing(null)}>Batal</button>
          </div>
        </Card>
      )}

      {rows?.length === 0 && <Empty>Belum ada artikel.</Empty>}
      <ul className="space-y-3">
        {rows?.map((r: Row) => (
          <li key={r.id}>
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-serif text-xl">{r.title}</p>
                  <p className="mt-1 text-sm text-muted">/insights/{r.slug} · {r.lang === "en" ? "EN" : "BM"}{r.publishedAt ? ` · ${new Date(r.publishedAt).toLocaleDateString("ms-MY")}` : ""}</p>
                </div>
                <Pill tone={r.status === "published" ? "ok" : "warn"}>{r.status === "published" ? "Diterbitkan" : "Draf"}</Pill>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn-sm" onClick={() => { setF({ ...r, tags: r.tags.join(", ") }); setSlugTouched(true); setPreview(false); setEditing(r.id); }}>Sunting</button>
                {r.status === "published" && (
                  <>
                    <a className="btn-sm" href={`/insights/${r.slug}`} target="_blank" rel="noopener">Lihat</a>
                    <button className="btn-sm" disabled={act.busy} onClick={async () => { if (await act.run(() => setDoc(doc(db(), "articles", r.id), { status: "draft", updatedAt: serverTimestamp() }, { merge: true }))) await pub.publish(["articles"]); }}>Nyahterbit</button>
                  </>
                )}
                <button
                  className="btn-sm"
                  disabled={act.busy}
                  onClick={async () => {
                    if (!confirm(`Padam "${r.title}"? Tindakan ini tidak boleh dibatalkan.`)) return;
                    if (await act.run(() => deleteDoc(doc(db(), "articles", r.id)))) await pub.publish(["articles"]);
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
