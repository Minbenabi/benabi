import { JUZ, SURAHS, TOTAL_VERSES } from "./metadata";
import type { AudioSegment, DisplayStatus, QuranRecording, RecordingStatus, SurahMeta, Track, VerseRange } from "./types";

export * from "./types";
export { SURAHS, JUZ, TOTAL_VERSES };

export const surah = (n: number): SurahMeta | undefined => SURAHS[n - 1];
export const juz = (n: number) => JUZ[n - 1];

/** Juz numbers a verse range touches (canonical metadata, not guessed). */
export function juzOf(r: VerseRange): number[] {
  return JUZ.filter((j) => j.ranges.some((x) => x.surah === r.surah && x.from <= r.to && x.to >= r.from)).map((j) => j.number);
}

export function juzForSurah(n: number): number[] {
  const s = surah(n);
  return s ? juzOf({ surah: n, from: 1, to: s.verses }) : [];
}

/* ───────────── Segment validation ───────────── */

export function segmentIssues(seg: AudioSegment, durationSec?: number): string[] {
  const out: string[] = [];
  const s = surah(seg.surah);
  if (!s) return [`Surah ${seg.surah} tidak wujud (1–114).`];
  if (!Number.isInteger(seg.from) || !Number.isInteger(seg.to) || seg.from < 1 || seg.to > s.verses || seg.from > seg.to)
    out.push(`${s.rumi}: julat ayat mesti antara 1 dan ${s.verses}.`);
  if (!(seg.startSec >= 0) || !(seg.endSec > seg.startSec)) out.push(`${s.rumi}: masa mula/tamat tidak sah.`);
  if (durationSec && seg.endSec > durationSec + 0.5) out.push(`${s.rumi}: masa tamat melebihi tempoh fail.`);
  return out;
}

/** Segments within one file must be in canonical order and must not overlap in time. */
export function recordingIssues(r: Pick<QuranRecording, "segments" | "durationSec" | "title">): string[] {
  const out: string[] = [];
  if (!r.title?.trim()) out.push("Tajuk diperlukan.");
  if (!r.segments.length) out.push("Sekurang-kurangnya satu segmen (surah + julat ayat + masa) diperlukan.");
  r.segments.forEach((s) => out.push(...segmentIssues(s, r.durationSec)));
  for (let i = 1; i < r.segments.length; i++) {
    const a = r.segments[i - 1];
    const b = r.segments[i];
    if (b.surah < a.surah || (b.surah === a.surah && b.from <= a.to)) out.push(`Segmen ${i + 1} tidak mengikut susunan mushaf.`);
    if (b.startSec < a.endSec - 0.05) out.push(`Segmen ${i + 1} bertindih masa dengan segmen ${i}.`);
  }
  return out;
}

/* ───────────── Status workflow ───────────── */

export type QuranClaims = Partial<Record<"founder" | "superAdmin" | "admin" | "quranEditor" | "tajwidReviewer", boolean>>;
export const isQuranPublisher = (c?: QuranClaims | null) => !!(c?.founder || c?.superAdmin || c?.admin);
export const isQuranEditor = (c?: QuranClaims | null) => isQuranPublisher(c) || !!c?.quranEditor;
export const isTajwidReviewer = (c?: QuranClaims | null) => isQuranPublisher(c) || !!c?.tajwidReviewer;
export const isQuranStaff = (c?: QuranClaims | null) => isQuranEditor(c) || isTajwidReviewer(c);

/** Allowed moves. Mirrors firestore.rules (quranRecordings). */
const NEXT: Record<RecordingStatus, RecordingStatus[]> = {
  recording: ["uploaded", "archived"],
  uploaded: ["audio_review", "recording", "archived"],
  audio_review: ["tajwid_review", "uploaded", "archived"],
  tajwid_review: ["approved", "uploaded", "archived"],
  approved: ["published", "tajwid_review", "archived"],
  published: ["approved", "archived"],
  archived: ["uploaded"],
};

export function canMove(from: RecordingStatus, to: RecordingStatus, c: QuranClaims): boolean {
  if (!NEXT[from].includes(to)) return false;
  if (to === "published" || from === "published") return isQuranPublisher(c);
  if (to === "approved" || (from === "tajwid_review" && to === "uploaded")) return isTajwidReviewer(c);
  return isQuranEditor(c);
}
export const nextStatuses = (from: RecordingStatus, c: QuranClaims) => NEXT[from].filter((t) => canMove(from, t, c));

/* ───────────── Coverage (computed from real records only) ───────────── */

const ORDER: DisplayStatus[] = ["not_recorded", "archived", "recording", "uploaded", "audio_review", "tajwid_review", "approved", "published"];

/**
 * Per-verse best status across recordings. A verse is "published" only if a
 * published recording's segment covers it.
 */
export function verseStatusMap(recs: Pick<QuranRecording, "status" | "segments">[]): DisplayStatus[][] {
  const m: DisplayStatus[][] = SURAHS.map((s) => Array<DisplayStatus>(s.verses + 1).fill("not_recorded"));
  for (const r of recs) {
    for (const seg of r.segments) {
      if (segmentIssues(seg).length) continue;
      const row = m[seg.surah - 1];
      for (let v = seg.from; v <= seg.to; v++) if (ORDER.indexOf(r.status) > ORDER.indexOf(row[v])) row[v] = r.status;
    }
  }
  return m;
}

function rangeStatus(m: DisplayStatus[][], ranges: VerseRange[]): { status: DisplayStatus; published: number; total: number } {
  let published = 0;
  let total = 0;
  let worst: DisplayStatus = "published";
  let bestInProgress: DisplayStatus | null = null;
  for (const r of ranges)
    for (let v = r.from; v <= r.to; v++) {
      const s = m[r.surah - 1][v];
      total++;
      if (s === "published") published++;
      if (ORDER.indexOf(s) < ORDER.indexOf(worst)) worst = s;
      if (s !== "published" && s !== "not_recorded" && s !== "archived" && (!bestInProgress || ORDER.indexOf(s) > ORDER.indexOf(bestInProgress))) bestInProgress = s;
    }
  let status: DisplayStatus;
  if (published === total) status = "published";
  // Every verse has reached at least this stage.
  else if (worst !== "not_recorded" && worst !== "archived") status = worst;
  // Some work exists (in progress or partly published) but not for every verse.
  else if (bestInProgress || published) status = bestInProgress ?? "recording";
  else status = "not_recorded";
  return { status, published, total };
}

export type CoverageRow = { number: number; status: DisplayStatus; published: number; total: number; complete: boolean };

export function coverage(recs: Pick<QuranRecording, "status" | "segments">[]) {
  const m = verseStatusMap(recs);
  const surahs: CoverageRow[] = SURAHS.map((s) => {
    const r = rangeStatus(m, [{ surah: s.number, from: 1, to: s.verses }]);
    return { number: s.number, ...r, complete: r.published === r.total };
  });
  const juzRows: CoverageRow[] = JUZ.map((j) => {
    const r = rangeStatus(m, j.ranges);
    return { number: j.number, ...r, complete: r.published === r.total };
  });
  const publishedVerses = surahs.reduce((a, s) => a + s.published, 0);
  return {
    surahs,
    juz: juzRows,
    publishedVerses,
    totalVerses: TOTAL_VERSES,
    completeSurahs: surahs.filter((s) => s.complete).length,
    completeJuz: juzRows.filter((j) => j.complete).length,
    /** Truthful headline claim: only when all 30 juz are published. */
    allComplete: juzRows.every((j) => j.complete),
  };
}

/* ───────────── Presentation ───────────── */

export function rangeLabel(seg: VerseRange): string {
  const s = surah(seg.surah);
  if (!s) return "";
  return seg.from === 1 && seg.to === s.verses ? s.rumi : `${s.rumi} ${seg.from}–${seg.to}`;
}

export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

export const RECITER_NAME = "Abdul Muhaimin bin Abirerah";

export function toTrack(r: QuranRecording, downloadsEnabled: boolean): Track | null {
  if (r.status !== "published" || !r.streamingUrl || recordingIssues(r).length) return null;
  const first = r.segments[0];
  return {
    id: r.id,
    title: r.title,
    subtitle: RECITER_NAME,
    src: r.streamingUrl,
    durationSec: r.durationSec,
    href: r.kind === "juz" && r.juz ? `/quran/juz/${r.juz}` : `/quran/surah/${first.surah}`,
    segments: r.segments,
    downloadable: downloadsEnabled && r.downloadAllowed,
  };
}
