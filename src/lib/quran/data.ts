import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { coverage, recordingIssues, toTrack, type QuranRecording, type Track } from "./model";

export const QURAN_TAG = "quran:recordings";

export type QuranSettings = { downloadsEnabled: boolean; reciterNoteMs: string };
const DEFAULT_SETTINGS: QuranSettings = { downloadsEnabled: false, reciterNoteMs: "" };

export type QuranLibrary = {
  tracks: Track[];
  settings: QuranSettings;
  coverage: ReturnType<typeof coverage>;
  /** "unavailable" = Firebase not configured/unreachable — pages show an honest notice, never fake data. */
  source: "firestore" | "unavailable";
};

function plain<T>(v: unknown): T {
  return JSON.parse(
    JSON.stringify(v, (_k, x) => (x && typeof x === "object" && typeof x.toDate === "function" ? x.toDate().toISOString() : x)),
  ) as T;
}

async function withTimeout<T>(p: Promise<T>, ms = 5000): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([p, new Promise<T>((_, rej) => (t = setTimeout(() => rej(new Error("Firestore timeout")), ms)))]);
  } finally {
    clearTimeout(t);
  }
}

const empty = (): QuranLibrary => ({ tracks: [], settings: DEFAULT_SETTINGS, coverage: coverage([]), source: "unavailable" });

/**
 * Published recordings only (mirrors firestore.rules). Coverage is computed
 * from these real records — never from a hard-coded number.
 */
export async function getQuranLibrary(): Promise<QuranLibrary> {
  "use cache";
  cacheTag(QURAN_TAG);
  if (!isAdminConfigured()) {
    cacheLife("hours");
    return empty();
  }
  try {
    const db = adminDb();
    const [snap, set] = await withTimeout(
      Promise.all([db.collection("quranRecordings").where("status", "==", "published").get(), db.doc("quranSettings/site").get()]),
    );
    const settings = { ...DEFAULT_SETTINGS, ...(set.exists ? plain<Partial<QuranSettings>>(set.data()) : {}) };
    const recs = snap.docs
      .map((d) => ({ ...plain<QuranRecording>(d.data()), id: d.id }))
      .filter((r) => Array.isArray(r.segments) && recordingIssues(r).length === 0)
      .sort((a, b) => a.segments[0].surah - b.segments[0].surah || a.segments[0].from - b.segments[0].from);
    cacheLife("max");
    return {
      tracks: recs.map((r) => toTrack(r, settings.downloadsEnabled)).filter((t): t is Track => !!t),
      settings,
      coverage: coverage(recs),
      source: "firestore",
    };
  } catch (e) {
    console.error("[quran] getQuranLibrary:", (e as Error).message);
    cacheLife("minutes");
    return empty();
  }
}

export function tracksForSurah(lib: QuranLibrary, n: number) {
  return lib.tracks.filter((t) => t.segments.some((s) => s.surah === n));
}
