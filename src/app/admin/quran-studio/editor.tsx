"use client";

import { collection, deleteDoc, doc, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { deleteObject, getBlob, getDownloadURL, ref, uploadBytes, uploadBytesResumable } from "firebase/storage";
import { useEffect, useMemo, useRef, useState } from "react";
import { db, storage } from "@/lib/firebase/client";
import { analyseChannels, analysisWarnings } from "@/lib/quran/analysis";
import {
  canMove, formatTime, JUZ, nextStatuses, rangeLabel, recordingIssues, STATUS_LABELS, surah, SURAHS,
  type AudioAnalysis, type AudioSegment, type QuranClaims, type QuranRecording, type RecordingStatus,
} from "@/lib/quran/model";
import { refreshPublic } from "../actions";
import { useQuranStudio } from "./guard";

type DraftSeg = { surah: number; from: number; to: number; start: string; end: string };
const ANALYSE_LIMIT = 150 * 1024 * 1024;
const STREAM_TYPES: Record<string, string> = { mp3: "audio/mpeg", m4a: "audio/mp4", mp4: "audio/mp4", aac: "audio/aac" };
const MASTER_TYPES: Record<string, string> = { ...STREAM_TYPES, wav: "audio/wav", flac: "audio/flac" };
const LOCKED: RecordingStatus[] = ["tajwid_review", "approved", "published"];

export function parseTime(s: string): number {
  const t = s.trim();
  if (!t) return NaN;
  const parts = t.split(":").map((x) => Number(x));
  if (parts.some((x) => !Number.isFinite(x) || x < 0) || parts.length > 3) return NaN;
  return parts.reduce((a, x) => a * 60 + x, 0);
}
const fmt = (n: number) => (Number.isFinite(n) ? formatTime(n) + (n % 1 ? String(Math.round((n % 1) * 10) / 10).slice(1) : "") : "");
const ext = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";
const safeName = (name: string) => name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(-80);
const typeOf = (f: File, table: Record<string, string>) => (f.type && Object.values(table).includes(f.type) ? f.type : table[ext(f.name)]);

function fileDuration(file: Blob): Promise<number> {
  return new Promise((res, rej) => {
    const a = document.createElement("audio");
    const url = URL.createObjectURL(file);
    a.preload = "metadata";
    a.onloadedmetadata = () => { res(a.duration); URL.revokeObjectURL(url); };
    a.onerror = () => { rej(new Error("Pelayar tidak dapat membaca fail audio ini.")); URL.revokeObjectURL(url); };
    a.src = url;
  });
}

type Props = { rec: QuranRecording | null; claims: QuranClaims; onClose: () => void; onCreated: (id: string) => void };

export function Editor({ rec, claims, onClose, onCreated }: Props) {
  const { user, editor, publisher } = useQuranStudio();
  const id = useMemo(() => rec?.id ?? doc(collection(db(), "quranRecordings")).id, [rec]);
  const isNew = !rec;
  const status: RecordingStatus = rec?.status ?? "recording";
  const locked = LOCKED.includes(status) || !editor;

  const [title, setTitle] = useState(rec?.title ?? "");
  const [kind, setKind] = useState<QuranRecording["kind"]>(rec?.kind ?? "surah");
  const [juzNo, setJuzNo] = useState<number>(rec?.juz ?? 1);
  const [recordedOn, setRecordedOn] = useState(rec?.recordedOn ?? "");
  const [notes, setNotes] = useState(rec?.notes ?? "");
  const [featured, setFeatured] = useState(rec?.featured ?? false);
  const [downloadAllowed, setDownloadAllowed] = useState(rec?.downloadAllowed ?? false);
  const [duration, setDuration] = useState<number>(rec?.durationSec ?? 0);
  const [segs, setSegs] = useState<DraftSeg[]>(
    rec?.segments.map((s) => ({ surah: s.surah, from: s.from, to: s.to, start: fmt(s.startSec), end: fmt(s.endSec) })) ?? [{ surah: 1, from: 1, to: 7, start: "", end: "" }],
  );
  const [analysis, setAnalysis] = useState<AudioAnalysis | null>(rec?.analysis ?? null);
  const [file, setFile] = useState<File | null>(null);
  const [master, setMaster] = useState<File | null>(null);
  const [progress, setProgress] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const preview = useRef<HTMLAudioElement>(null);
  const stopAt = useRef<number | null>(null);

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const segments: AudioSegment[] = segs.map((s) => ({ surah: s.surah, from: s.from, to: s.to, startSec: parseTime(s.start), endSec: parseTime(s.end) }));
  const issues = recordingIssues({ title, segments, durationSec: duration });
  if (!rec?.reviewPath && !file) issues.push("Fail audio penstriman (MP3/M4A) belum dimuat naik.");

  function setSeg(i: number, patch: Partial<DraftSeg>) {
    setSegs((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  }

  async function pickFile(f: File | null) {
    setMsg(null);
    if (!f) return setFile(null);
    if (!typeOf(f, STREAM_TYPES)) return setMsg({ ok: false, text: "Fail penstriman mesti MP3 atau M4A/AAC. Simpan WAV/FLAC sebagai rakaman induk." });
    setFile(f);
    try {
      setDuration(Math.round((await fileDuration(f)) * 10) / 10);
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(f));
    setAnalysis(null);
  }

  async function analyse() {
    setMsg(null);
    try {
      let blob: Blob | null = file;
      if (!blob && rec?.reviewPath) {
        if ((rec.sizeBytes ?? 0) > ANALYSE_LIMIT) throw new Error("Fail terlalu besar untuk dianalisis dalam pelayar.");
        setProgress("Memuat turun fail untuk analisis…");
        blob = await getBlob(ref(storage(), rec.reviewPath));
      }
      if (!blob) throw new Error("Tiada fail untuk dianalisis.");
      if (blob.size > ANALYSE_LIMIT) throw new Error(`Fail melebihi ${ANALYSE_LIMIT / 1024 / 1024} MB — analisis pelayar dilangkau. Semak dengan perisian audio.`);
      setProgress("Menyahkod audio…");
      const ctx = new AudioContext();
      const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
      await ctx.close();
      const chans = Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i));
      const a = { ...analyseChannels(chans, buf.sampleRate), analysedAt: new Date().toISOString() };
      setAnalysis(a);
      setDuration(a.durationSec);
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setProgress("");
    }
  }

  async function loadPreview() {
    if (!rec?.reviewPath) return;
    setProgress("Memuatkan pratonton…");
    try {
      const b = await getBlob(ref(storage(), rec.reviewPath));
      setPreviewUrl(URL.createObjectURL(b));
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setProgress("");
    }
  }

  function playSegment(s: AudioSegment) {
    const a = preview.current;
    if (!a || !Number.isFinite(s.startSec)) return;
    a.currentTime = s.startSec;
    stopAt.current = s.endSec;
    a.play().catch(() => {});
  }

  function upload(path: string, f: File, contentType: string) {
    return new Promise<void>((res, rej) => {
      const task = uploadBytesResumable(ref(storage(), path), f, { contentType });
      task.on("state_changed", (s) => setProgress(`Memuat naik ${f.name}: ${Math.round((s.bytesTransferred / s.totalBytes) * 100)}%`), rej, () => res());
    });
  }

  async function save() {
    if (issues.length) return setMsg({ ok: false, text: "Betulkan isu yang disenaraikan dahulu." });
    setBusy(true);
    setMsg(null);
    try {
      const version = (rec?.version ?? 0) + (file ? 1 : 0) || 1;
      const patch: Record<string, unknown> = {
        title: title.trim(), kind, juz: kind === "juz" ? juzNo : null, recordedOn, notes, featured, downloadAllowed,
        segments, durationSec: duration, analysis, version, updatedAt: serverTimestamp(), updatedBy: user.uid,
      };
      if (file) {
        const path = `private/quran/review-recordings/${id}/v${version}-${safeName(file.name)}`;
        await upload(path, file, typeOf(file, STREAM_TYPES)!);
        Object.assign(patch, { reviewPath: path, format: ext(file.name), sizeBytes: file.size });
        if (rec?.reviewPath) patch.history = [...((rec as QuranRecording & { history?: unknown[] }).history ?? []), { version: rec.version, reviewPath: rec.reviewPath, replacedAt: new Date().toISOString() }];
        // New audio always goes back through review.
        if (rec && rec.status === "audio_review") patch.status = "uploaded";
      }
      if (master) {
        const t = typeOf(master, MASTER_TYPES);
        if (!t) throw new Error("Rakaman induk mesti WAV, FLAC, MP3 atau M4A.");
        const mp = `private/quran/master-recordings/${id}/${safeName(master.name)}`;
        await upload(mp, master, t);
        patch.masterPath = mp;
      }
      if (isNew) {
        await setDoc(doc(db(), "quranRecordings", id), { ...patch, status: patch.reviewPath ? "uploaded" : "recording", createdAt: serverTimestamp(), createdBy: user.uid });
        onCreated(id);
      } else {
        await updateDoc(doc(db(), "quranRecordings", id), patch);
      }
      setFile(null);
      setMaster(null);
      setMsg({ ok: true, text: "Disimpan. Rakaman belum awam sehingga diterbitkan." });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  /** Workflow move + append-only review record, in one batch. */
  async function move(to: RecordingStatus) {
    if (!rec) return;
    const back = (status === "audio_review" || status === "tajwid_review") && (to === "uploaded");
    if (back && !reviewNote.trim()) return setMsg({ ok: false, text: "Nyatakan pembetulan yang diperlukan dalam nota semakan." });
    setBusy(true);
    setMsg(null);
    try {
      if (status === "published") return await unpublish(to);
      const b = writeBatch(db());
      b.update(doc(db(), "quranRecordings", rec.id), { status: to, updatedAt: serverTimestamp(), updatedBy: user.uid });
      const stage = status === "audio_review" ? "audio" : status === "tajwid_review" ? "tajwid" : null;
      if (stage) b.set(doc(collection(db(), "quranRecordings", rec.id, "reviews")), { stage, decision: back ? "changes" : "approve", note: reviewNote.trim(), by: user.uid, byEmail: user.email, at: serverTimestamp(), from: status, to });
      await b.commit();
      setReviewNote("");
      setMsg({ ok: true, text: `Status: ${STATUS_LABELS[to]}.` });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (!rec?.reviewPath) return;
    setBusy(true);
    setMsg(null);
    let pubPath = "";
    try {
      setProgress("Menyalin fail ke kawasan penstriman awam…");
      const blob = await getBlob(ref(storage(), rec.reviewPath));
      pubPath = `public/quran/streaming/${rec.id}/v${rec.version}-${rec.reviewPath.split("/").pop()!.replace(/^v\d+-/, "")}`;
      const contentType = STREAM_TYPES[ext(pubPath)] ?? "audio/mpeg";
      // Versioned file name → safe to cache forever at the edge/browser.
      await uploadBytes(ref(storage(), pubPath), blob, { contentType, cacheControl: "public, max-age=31536000, immutable" });
      const url = await getDownloadURL(ref(storage(), pubPath));
      await updateDoc(doc(db(), "quranRecordings", rec.id), { status: "published", streamingPath: pubPath, streamingUrl: url, publishedAt: serverTimestamp(), updatedAt: serverTimestamp(), updatedBy: user.uid });
      const r = await refreshPublic(await user.getIdToken(), ["quran"]);
      setMsg({ ok: r.ok, text: r.ok ? "Diterbitkan. Laman awam akan dikemas kini dalam beberapa saat." : `Diterbitkan, tetapi laman awam belum dikemas kini: ${r.error}` });
    } catch (e) {
      if (pubPath) await deleteObject(ref(storage(), pubPath)).catch(() => {});
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  async function unpublish(to: RecordingStatus) {
    if (!rec) return;
    try {
      await updateDoc(doc(db(), "quranRecordings", rec.id), { status: to, streamingPath: "", streamingUrl: "", updatedAt: serverTimestamp(), updatedBy: user.uid });
      if (rec.streamingPath) await deleteObject(ref(storage(), rec.streamingPath)).catch(() => {});
      const r = await refreshPublic(await user.getIdToken(), ["quran"]);
      setMsg({ ok: true, text: `Ditarik balik daripada laman awam (${STATUS_LABELS[to]}).${r.ok ? "" : " Cache awam: " + r.error}` });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!rec || !confirm(`Padam rekod “${rec.title}” secara kekal? Fail dalam Storage tidak dipadam secara automatik.`)) return;
    try {
      await deleteDoc(doc(db(), "quranRecordings", rec.id));
      onClose();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  }

  const moves = rec ? nextStatuses(status, claims).filter((t) => t !== "published") : [];
  const warnings = analysis ? analysisWarnings(analysis) : [];

  return (
    <div role="dialog" aria-modal="true" aria-label="Penyunting rakaman" className="fixed inset-0 z-[55] flex justify-end bg-ink/40">
      <div className="h-full w-full max-w-3xl overflow-y-auto bg-bg px-6 py-8 shadow-2xl sm:px-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{isNew ? "Rakaman baharu" : `${STATUS_LABELS[status]} · v${rec?.version}`}</p>
            <h2 className="mt-2 font-serif text-3xl">{title || "Tanpa tajuk"}</h2>
          </div>
          <button onClick={onClose} className="btn-sm">Tutup</button>
        </div>

        {locked && !isNew && (
          <p className="mt-6 border-l-2 border-gold pl-4 text-sm text-muted">
            Kandungan dikunci semasa {STATUS_LABELS[status].toLowerCase()}. Hantar semula ke peringkat awal untuk mengubah audio atau segmen.
          </p>
        )}

        <fieldset disabled={locked && !isNew} className="mt-8 grid gap-5 disabled:opacity-70">
          <label className="grid gap-1.5 text-sm">Tajuk paparan
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="cth. Surah Al-Mulk" maxLength={200} />
          </label>
          <div className="grid gap-5 sm:grid-cols-3">
            <label className="grid gap-1.5 text-sm">Jenis
              <select className="input" value={kind} onChange={(e) => setKind(e.target.value as QuranRecording["kind"])}>
                <option value="surah">Surah</option><option value="juz">Juzuk</option><option value="passage">Petikan</option>
              </select>
            </label>
            {kind === "juz" && (
              <label className="grid gap-1.5 text-sm">Juzuk
                <select className="input" value={juzNo} onChange={(e) => setJuzNo(Number(e.target.value))}>
                  {JUZ.map((j) => <option key={j.number} value={j.number}>{j.number}</option>)}
                </select>
              </label>
            )}
            <label className="grid gap-1.5 text-sm">Tarikh rakaman
              <input type="date" className="input" value={recordedOn} onChange={(e) => setRecordedOn(e.target.value)} />
            </label>
          </div>

          <div className="border-t border-line pt-5">
            <p className="font-medium">Audio</p>
            <p className="mt-1 text-xs text-muted">Hanya bacaan asli pengasas. Fail penstriman (MP3/M4A) disimpan secara peribadi sehingga diterbitkan; rakaman induk (WAV/FLAC) tidak pernah awam.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">Fail penstriman {rec?.reviewPath && <span className="text-xs text-muted">(semasa: {rec.reviewPath.split("/").pop()})</span>}
                <input type="file" accept=".mp3,.m4a,.aac,audio/mpeg,audio/mp4" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} className="text-sm" />
              </label>
              <label className="grid gap-1.5 text-sm">Rakaman induk (pilihan) {rec?.masterPath && <span className="text-xs text-muted">(ada)</span>}
                <input type="file" accept=".wav,.flac,.mp3,.m4a" onChange={(e) => setMaster(e.target.files?.[0] ?? null)} className="text-sm" />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <span>Tempoh: <b className="tabular-nums">{formatTime(duration)}</b></span>
              <button type="button" className="btn-sm" onClick={analyse}>Analisis teknikal</button>
              {!previewUrl && rec?.reviewPath && <button type="button" className="btn-sm" onClick={loadPreview}>Muatkan pratonton</button>}
            </div>
          </div>
        </fieldset>

        {previewUrl && (
          <audio
            ref={preview}
            controls
            src={previewUrl}
            className="mt-4 w-full"
            onTimeUpdate={(e) => {
              if (stopAt.current != null && e.currentTarget.currentTime >= stopAt.current) {
                e.currentTarget.pause();
                stopAt.current = null;
              }
            }}
          />
        )}

        {analysis && (
          <div className="mt-4 text-sm">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
              <dt className="text-muted">Puncak</dt><dd className="tabular-nums">{analysis.peakDb} dBFS</dd>
              <dt className="text-muted">RMS</dt><dd className="tabular-nums">{analysis.rmsDb} dBFS</dd>
              <dt className="text-muted">Clipping</dt><dd className="tabular-nums">{analysis.clippedSamples}</dd>
              <dt className="text-muted">Saluran / kadar</dt><dd className="tabular-nums">{analysis.channels} / {analysis.sampleRate} Hz</dd>
              <dt className="text-muted">Senyap awal</dt><dd className="tabular-nums">{analysis.leadingSilenceSec}s</dd>
              <dt className="text-muted">Senyap akhir</dt><dd className="tabular-nums">{analysis.trailingSilenceSec}s</dd>
            </dl>
            {warnings.length > 0 && <ul className="mt-2 list-disc pl-5 text-[#8a4b1f] dark:text-gold">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
            <p className="mt-2 text-xs text-muted">Analisis asas pelayar (bukan pengukuran LUFS). Kualiti bacaan dan tajwid dinilai oleh penyemak manusia.</p>
          </div>
        )}

        <fieldset disabled={locked && !isNew} className="mt-8 border-t border-line pt-5 disabled:opacity-70">
          <legend className="font-medium">Segmen (surah · ayat · masa)</legend>
          <p className="mt-1 text-xs text-muted">
            Masa mula/tamat dimasukkan dengan mendengar fail — tidak sekali-kali dianggar daripada tempoh. Format m:ss atau j:mm:ss.
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <button type="button" className="btn-sm" onClick={() => setSegs((x) => [...x, { surah: x.at(-1)?.surah ?? 1, from: 1, to: 1, start: "", end: "" }])}>+ Segmen</button>
            {kind === "juz" && (
              <button type="button" className="btn-sm" onClick={() => setSegs(JUZ[juzNo - 1].ranges.map((r) => ({ ...r, start: "", end: "" })))}>Isi julat Juzuk {juzNo}</button>
            )}
          </div>
          <ol className="mt-4 grid gap-3">
            {segs.map((s, i) => {
              const meta = surah(s.surah);
              const seg = segments[i];
              return (
                <li key={i} className="grid grid-cols-2 items-end gap-2 border-b border-line pb-3 text-sm sm:grid-cols-[1.6fr_.6fr_.6fr_.8fr_.8fr_auto]">
                  <label className="col-span-2 grid gap-1 sm:col-span-1">Surah
                    <select className="input" value={s.surah} onChange={(e) => { const n = Number(e.target.value); setSeg(i, { surah: n, from: 1, to: surah(n)!.verses }); }}>
                      {SURAHS.map((x) => <option key={x.number} value={x.number}>{x.number}. {x.rumi} ({x.verses})</option>)}
                    </select>
                  </label>
                  <label className="grid gap-1">Ayat dari<input type="number" min={1} max={meta?.verses} className="input" value={s.from} onChange={(e) => setSeg(i, { from: Number(e.target.value) })} /></label>
                  <label className="grid gap-1">hingga<input type="number" min={1} max={meta?.verses} className="input" value={s.to} onChange={(e) => setSeg(i, { to: Number(e.target.value) })} /></label>
                  <label className="grid gap-1">Mula<input className="input" value={s.start} onChange={(e) => setSeg(i, { start: e.target.value })} placeholder="0:00" /></label>
                  <label className="grid gap-1">Tamat<input className="input" value={s.end} onChange={(e) => setSeg(i, { end: e.target.value })} placeholder="m:ss" /></label>
                  <div className="col-span-2 flex gap-1 sm:col-span-1">
                    {previewUrl && <button type="button" className="btn-sm" onClick={() => playSegment(seg)} aria-label={`Dengar segmen ${i + 1}`}>▶</button>}
                    {segs.length > 1 && <button type="button" className="btn-sm" onClick={() => setSegs((x) => x.filter((_, j) => j !== i))} aria-label={`Buang segmen ${i + 1}`}>✕</button>}
                  </div>
                  <span className="col-span-full text-xs text-muted">{rangeLabel(s)}</span>
                </li>
              );
            })}
          </ol>
        </fieldset>

        <fieldset className="mt-6 grid gap-3 text-sm" disabled={(locked && !isNew && !publisher) || !editor}>
          <label className="flex items-center gap-2"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> Tonjolkan di laman Al-Quran</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={downloadAllowed} onChange={(e) => setDownloadAllowed(e.target.checked)} /> Boleh dimuat turun (jika muat turun dibuka dalam tetapan)</label>
          <label className="grid gap-1.5">Nota dalaman<textarea className="input min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        </fieldset>

        {issues.length > 0 && (
          <ul className="mt-6 list-disc space-y-1 pl-5 text-sm text-[#8a4b1f] dark:text-gold" aria-live="polite">
            {issues.map((x) => <li key={x}>{x}</li>)}
          </ul>
        )}
        {progress && <p className="mt-4 text-sm text-muted" aria-live="polite">{progress}</p>}
        {msg && <p role="status" className={`mt-4 text-sm ${msg.ok ? "text-forest dark:text-gold" : "text-red-700"}`}>{msg.text}</p>}

        <div className="mt-6 flex flex-wrap gap-3">
          {editor && (!locked || isNew || publisher) && (
            <button className="btn-primary" disabled={busy || issues.length > 0} onClick={save}>{isNew ? "Cipta rakaman" : "Simpan"}</button>
          )}
        </div>

        {rec && (
          <section className="mt-10 border-t border-line pt-6" aria-labelledby="aliran">
            <h3 id="aliran" className="font-serif text-2xl">Aliran semakan</h3>
            <ol className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted">
              {(["recording", "uploaded", "audio_review", "tajwid_review", "approved", "published"] as const).map((s, i) => (
                <li key={s} className={s === status ? "font-semibold text-fg" : ""}>{i > 0 && "→ "}{STATUS_LABELS[s]}</li>
              ))}
            </ol>
            {(status === "audio_review" || status === "tajwid_review") && (
              <label className="mt-4 grid gap-1.5 text-sm">Nota semakan (wajib jika meminta pembetulan)
                <textarea className="input min-h-20" value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} placeholder="cth. Ayat 12: mad perlu dipanjangkan; bunyi latar di 3:41" />
              </label>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {moves.map((to) => (
                <button key={to} className="btn-sm" disabled={busy} onClick={() => move(to)}>
                  {status === "published" ? "Tarik balik → " : "→ "}{STATUS_LABELS[to]}
                </button>
              ))}
              {status === "approved" && canMove("approved", "published", claims) && (
                <button className="btn-primary !py-2" disabled={busy} onClick={publish}>Terbitkan kepada umum</button>
              )}
              {publisher && status !== "published" && <button className="btn-sm text-red-700" onClick={remove}>Padam rekod</button>}
            </div>
            {status === "approved" && !publisher && <p className="mt-3 text-xs text-muted">Menunggu penerbit (pengasas/admin) untuk menerbitkan.</p>}
          </section>
        )}
      </div>
    </div>
  );
}
