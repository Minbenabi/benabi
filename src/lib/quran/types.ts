/** Canonical Quran metadata (generated, verified — see metadata.ts). */
export type SurahMeta = {
  number: number;
  arabic: string;
  /** Rumi transliteration as given by the source. */
  rumi: string;
  /** Malay meaning of the name. */
  ms: string;
  en: string;
  verses: number;
  revelation: "makki" | "madani";
};

export type VerseRange = { surah: number; from: number; to: number };
export type JuzMeta = { number: number; ranges: VerseRange[] };

/**
 * Recording workflow. "not_recorded" is implicit (no recording document covers
 * the passage) and is never stored.
 */
export const RECORDING_STATUSES = [
  "recording",
  "uploaded",
  "audio_review",
  "tajwid_review",
  "approved",
  "published",
  "archived",
] as const;
export type RecordingStatus = (typeof RECORDING_STATUSES)[number];
export type DisplayStatus = RecordingStatus | "not_recorded";

export const STATUS_LABELS: Record<DisplayStatus, string> = {
  not_recorded: "Belum Dirakam",
  recording: "Dalam Rakaman",
  uploaded: "Dimuat Naik",
  audio_review: "Semakan Audio",
  tajwid_review: "Semakan Tajwid",
  approved: "Diluluskan",
  published: "Diterbitkan",
  archived: "Diarkibkan",
};

/**
 * One continuous passage inside an audio file. Timestamps are entered and
 * checked by a human listening to the file — never inferred from duration.
 */
export type AudioSegment = VerseRange & { startSec: number; endSec: number };

export type AudioAnalysis = {
  durationSec: number;
  sampleRate: number;
  channels: number;
  peakDb: number;
  rmsDb: number;
  clippedSamples: number;
  leadingSilenceSec: number;
  trailingSilenceSec: number;
  analysedAt: string;
};

export type QuranRecording = {
  id: string;
  title: string;
  kind: "surah" | "juz" | "passage";
  /** Juz number when kind == "juz". */
  juz?: number | null;
  status: RecordingStatus;
  segments: AudioSegment[];
  durationSec: number;
  /** Streaming file (MP3/M4A) — under private/quran/review-recordings until published. */
  reviewPath?: string;
  /** Public streaming copy — exists only while published. */
  streamingPath?: string;
  streamingUrl?: string;
  /** Lossless master (WAV/FLAC) — private, never public. */
  masterPath?: string;
  format?: string;
  sizeBytes?: number;
  downloadAllowed: boolean;
  featured: boolean;
  version: number;
  recordedOn?: string;
  notes?: string;
  analysis?: AudioAnalysis | null;
  publishedAt?: string | null;
  updatedAt?: string;
};

/** What the public site and player need — derived from a published recording. */
export type Track = {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  durationSec: number;
  href: string;
  segments: AudioSegment[];
  downloadable: boolean;
};
