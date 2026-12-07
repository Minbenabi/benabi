"use client";

import Link from "next/link";
import { collection, doc, onSnapshot, setDoc } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { auth, signOut } from "@/components/studio/auth";
import { db } from "@/lib/firebase/client";
import { coverage, formatTime, JUZ, rangeLabel, RECORDING_STATUSES, STATUS_LABELS, SURAHS, TOTAL_VERSES, type DisplayStatus, type QuranRecording } from "@/lib/quran/model";
import { refreshPublic } from "../actions";
import { Editor } from "./editor";
import { useQuranStudio } from "./guard";

const CELL: Record<DisplayStatus, string> = {
  not_recorded: "border border-line",
  recording: "bg-stone dark:bg-stone/30",
  uploaded: "bg-stone dark:bg-stone/40",
  audio_review: "bg-sand ring-1 ring-olive/40 dark:bg-olive/40",
  tajwid_review: "bg-olive/60 dark:bg-olive/70",
  approved: "bg-forest/60 dark:bg-gold/50",
  published: "bg-forest dark:bg-gold",
  archived: "border border-dashed border-line",
};

export default function QuranStudio() {
  const { user, claims, editor, reviewer, publisher } = useQuranStudio();
  const [recs, setRecs] = useState<QuranRecording[] | null>(null);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState<string | "new" | null>(null);
  const [filter, setFilter] = useState<"all" | QuranRecording["status"]>("all");

  useEffect(
    () =>
      onSnapshot(
        collection(db(), "quranRecordings"),
        (s) => setRecs(s.docs.map((d) => ({ ...(d.data() as QuranRecording), id: d.id }))),
        (e) => setErr(e.message),
      ),
    [],
  );

  const cov = useMemo(() => coverage(recs ?? []), [recs]);
  const counts = useMemo(() => Object.fromEntries(RECORDING_STATUSES.map((s) => [s, (recs ?? []).filter((r) => r.status === s).length])), [recs]);
  const list = useMemo(
    () =>
      (recs ?? [])
        .filter((r) => filter === "all" || r.status === filter)
        .sort((a, b) => (a.segments[0]?.surah ?? 999) - (b.segments[0]?.surah ?? 999) || (a.segments[0]?.from ?? 0) - (b.segments[0]?.from ?? 0)),
    [recs, filter],
  );
  const current = open && open !== "new" ? recs?.find((r) => r.id === open) ?? null : null;

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">BENABI QURAN</p>
          <h1 className="mt-2 font-serif text-4xl">Quran Audio Studio</h1>
          <p className="mt-2 text-sm text-muted">
            {user.email} · {[publisher && "Penerbit", editor && "Editor audio", reviewer && "Penyemak tajwid"].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <Link href="/quran" className="btn-sm">Lihat laman awam</Link>
          {editor && <button className="btn-primary !py-2" onClick={() => setOpen("new")}>Rakaman baharu</button>}
          <button className="btn-sm" onClick={() => signOut(auth())}>Log keluar</button>
        </div>
      </header>

      {err && <p role="alert" className="mt-6 text-sm text-red-700">{err}</p>}
      {!recs && !err && <p className="mt-10 text-muted">Memuatkan rakaman…</p>}

      {recs && (
        <>
          {/* Progress — computed from real records. A juz is complete only when every verse is published. */}
          <section className="mt-10 grid gap-10 lg:grid-cols-12" aria-labelledby="kemajuan">
            <div className="lg:col-span-4">
              <h2 id="kemajuan" className="font-serif text-2xl">Kemajuan</h2>
              <dl className="mt-5 grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-muted">Juzuk lengkap</dt><dd className="tabular-nums">{cov.completeJuz} / 30</dd>
                <dt className="text-muted">Surah lengkap</dt><dd className="tabular-nums">{cov.completeSurahs} / 114</dd>
                <dt className="text-muted">Ayat diterbitkan</dt><dd className="tabular-nums">{cov.publishedVerses} / {TOTAL_VERSES}</dd>
              </dl>
              <ul className="mt-6 grid grid-cols-2 gap-y-1.5 text-xs">
                {RECORDING_STATUSES.map((s) => (
                  <li key={s} className="flex items-center gap-2">
                    <span className={`inline-block h-3 w-3 ${CELL[s]}`} aria-hidden /> {STATUS_LABELS[s]} <span className="text-muted tabular-nums">({counts[s]})</span>
                  </li>
                ))}
                <li className="flex items-center gap-2"><span className={`inline-block h-3 w-3 ${CELL.not_recorded}`} aria-hidden /> {STATUS_LABELS.not_recorded}</li>
              </ul>
            </div>
            <div className="lg:col-span-8">
              <p className="text-sm text-muted">Juzuk</p>
              <ol className="mt-2 grid grid-cols-10 gap-1">
                {cov.juz.map((j) => (
                  <li key={j.number} title={`Juzuk ${j.number}: ${STATUS_LABELS[j.status]} (${j.published}/${j.total} ayat diterbitkan)`} className={`flex h-9 items-center justify-center text-xs tabular-nums ${CELL[j.status]} ${j.status === "published" ? "text-ivory dark:text-ink" : ""}`}>
                    {j.number}
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm text-muted">Surah</p>
              <ol className="mt-2 grid grid-cols-[repeat(19,minmax(0,1fr))] gap-0.5">
                {cov.surahs.map((s) => (
                  <li key={s.number} title={`${s.number}. ${SURAHS[s.number - 1].rumi}: ${STATUS_LABELS[s.status]} (${s.published}/${s.total})`} className={`h-4 ${CELL[s.status]}`}>
                    <span className="sr-only">{s.number}. {SURAHS[s.number - 1].rumi}: {STATUS_LABELS[s.status]}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="mt-14" aria-labelledby="senarai">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
              <h2 id="senarai" className="font-serif text-2xl">Rakaman ({recs.length})</h2>
              <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="input !w-52" aria-label="Tapis status">
                <option value="all">Semua status</option>
                {RECORDING_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </div>
            {list.length ? (
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted">
                  <tr><th className="py-2 font-normal">Tajuk</th><th className="font-normal">Kandungan</th><th className="font-normal">Tempoh</th><th className="font-normal">Status</th><th className="font-normal">Versi</th></tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {list.map((r) => (
                    <tr key={r.id} className="cursor-pointer hover:bg-surface" onClick={() => setOpen(r.id)}>
                      <td className="py-3"><button className="text-left font-medium hover:underline" onClick={() => setOpen(r.id)}>{r.title}</button></td>
                      <td className="text-muted">{r.segments.map(rangeLabel).join(", ")}</td>
                      <td className="tabular-nums">{formatTime(r.durationSec)}</td>
                      <td><span className={`mr-2 inline-block h-2.5 w-2.5 ${CELL[r.status]}`} aria-hidden />{STATUS_LABELS[r.status]}</td>
                      <td className="tabular-nums text-muted">v{r.version}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="py-10 text-muted">{recs.length ? "Tiada rakaman dengan status ini." : "Belum ada rakaman. Mulakan dengan “Rakaman baharu”."}</p>
            )}
          </section>

          {publisher && <Settings />}
          <p className="mt-12 text-xs text-muted">Sempadan juzuk: {JUZ.length} juzuk daripada metadata yang disahkan (docs/QURAN_METADATA_GUIDE.md).</p>
        </>
      )}

      {open && (
        <Editor key={open} rec={current} claims={claims} onClose={() => setOpen(null)} onCreated={(id) => setOpen(id)} />
      )}
    </div>
  );
}

function Settings() {
  const { user } = useQuranStudio();
  const [s, setS] = useState<{ downloadsEnabled: boolean } | null>(null);
  const [note, setNote] = useState("");
  useEffect(() => onSnapshot(doc(db(), "quranSettings/site"), (d) => setS({ downloadsEnabled: d.data()?.downloadsEnabled === true })), []);
  if (!s) return null;
  async function toggle() {
    setNote("");
    try {
      await setDoc(doc(db(), "quranSettings/site"), { downloadsEnabled: !s!.downloadsEnabled }, { merge: true });
      const r = await refreshPublic(await user.getIdToken(), ["quran"]);
      setNote(r.ok ? "Disimpan. Laman awam akan dikemas kini dalam beberapa saat." : `Disimpan, laman awam belum dikemas kini: ${r.error}`);
    } catch (e) {
      setNote((e as Error).message);
    }
  }
  return (
    <section className="mt-14 border-t border-line pt-6" aria-labelledby="tetapan">
      <h2 id="tetapan" className="font-serif text-2xl">Tetapan awam</h2>
      <label className="mt-4 flex items-center gap-3 text-sm">
        <input type="checkbox" checked={s.downloadsEnabled} onChange={toggle} />
        Benarkan muat turun (hanya rakaman yang ditanda “boleh dimuat turun”). Jika dimatikan, tiada pautan muat turun dipaparkan.
      </label>
      {note && <p className="mt-2 text-sm text-muted">{note}</p>}
    </section>
  );
}
