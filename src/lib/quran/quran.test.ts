import { describe, expect, it } from "vitest";
import { canMove, coverage, formatTime, juzForSurah, juzOf, JUZ, rangeLabel, recordingIssues, SURAHS, toTrack, TOTAL_VERSES, type QuranRecording } from "./model";

const rec = (over: Partial<QuranRecording>): QuranRecording => ({
  id: "r", title: "T", kind: "surah", status: "published", segments: [], durationSec: 600, downloadAllowed: false,
  featured: false, version: 1, streamingUrl: "https://x/a.mp3", ...over,
});

describe("Quran metadata", () => {
  it("has 114 surahs and 6236 verses in canonical order", () => {
    expect(SURAHS).toHaveLength(114);
    expect(SURAHS.reduce((a, s) => a + s.verses, 0)).toBe(TOTAL_VERSES);
    expect(SURAHS.map((s) => s.number)).toEqual(Array.from({ length: 114 }, (_, i) => i + 1));
    expect(SURAHS[0]).toMatchObject({ rumi: "Al-Fatihah", verses: 7, revelation: "makki" });
    expect(SURAHS[1]).toMatchObject({ verses: 286, revelation: "madani" });
  });
  it("has 30 juz covering every verse once", () => {
    expect(JUZ).toHaveLength(30);
    const n = JUZ.flatMap((j) => j.ranges).reduce((a, r) => a + r.to - r.from + 1, 0);
    expect(n).toBe(TOTAL_VERSES);
    expect(JUZ[0].ranges).toEqual([{ surah: 1, from: 1, to: 7 }, { surah: 2, from: 1, to: 141 }]);
    expect(juzForSurah(2)).toEqual([1, 2, 3]);
    expect(juzOf({ surah: 2, from: 142, to: 142 })).toEqual([2]);
  });
});

describe("Recording validation", () => {
  it("rejects out-of-range verses, bad times and out-of-order segments", () => {
    expect(recordingIssues(rec({ segments: [{ surah: 1, from: 1, to: 7, startSec: 0, endSec: 60 }] }))).toEqual([]);
    expect(recordingIssues(rec({ segments: [{ surah: 1, from: 1, to: 8, startSec: 0, endSec: 60 }] }))).not.toEqual([]);
    expect(recordingIssues(rec({ segments: [{ surah: 115, from: 1, to: 1, startSec: 0, endSec: 1 }] }))).not.toEqual([]);
    expect(recordingIssues(rec({ segments: [{ surah: 1, from: 1, to: 7, startSec: 10, endSec: 5 }] }))).not.toEqual([]);
    expect(recordingIssues(rec({ segments: [{ surah: 1, from: 1, to: 7, startSec: 0, endSec: 900 }] }))).not.toEqual([]); // > duration
    expect(
      recordingIssues(rec({ segments: [{ surah: 2, from: 1, to: 5, startSec: 0, endSec: 60 }, { surah: 1, from: 1, to: 7, startSec: 60, endSec: 90 }] })),
    ).not.toEqual([]);
    expect(recordingIssues(rec({ segments: [] }))).not.toEqual([]);
  });
});

describe("Workflow permissions", () => {
  it("only publishers publish; only tajwid reviewers approve", () => {
    expect(canMove("approved", "published", { quranEditor: true })).toBe(false);
    expect(canMove("approved", "published", { founder: true })).toBe(true);
    expect(canMove("tajwid_review", "approved", { quranEditor: true })).toBe(false);
    expect(canMove("tajwid_review", "approved", { tajwidReviewer: true })).toBe(true);
    expect(canMove("uploaded", "published", { founder: true })).toBe(false); // no skipping review
    expect(canMove("published", "approved", { quranEditor: true })).toBe(false); // unpublish
  });
});

describe("Coverage", () => {
  it("is empty with no recordings and never claims completion", () => {
    const c = coverage([]);
    expect(c.publishedVerses).toBe(0);
    expect(c.completeJuz).toBe(0);
    expect(c.allComplete).toBe(false);
    expect(c.surahs[0].status).toBe("not_recorded");
  });
  it("marks a surah complete only when every verse is published", () => {
    const partial = coverage([rec({ segments: [{ surah: 1, from: 1, to: 6, startSec: 0, endSec: 50 }] })]);
    expect(partial.surahs[0]).toMatchObject({ complete: false, published: 6, total: 7 });
    const full = coverage([rec({ segments: [{ surah: 1, from: 1, to: 7, startSec: 0, endSec: 50 }] })]);
    expect(full.surahs[0]).toMatchObject({ complete: true, status: "published" });
    expect(full.completeSurahs).toBe(1);
  });
  it("a juz is complete only when all its ranges are published", () => {
    const onlyFatihah = coverage([rec({ segments: [{ surah: 1, from: 1, to: 7, startSec: 0, endSec: 50 }] })]);
    expect(onlyFatihah.juz[0].complete).toBe(false);
    const juz1 = coverage([
      rec({ segments: [{ surah: 1, from: 1, to: 7, startSec: 0, endSec: 50 }, { surah: 2, from: 1, to: 141, startSec: 50, endSec: 590 }] }),
    ]);
    expect(juz1.juz[0].complete).toBe(true);
    expect(juz1.juz[1].complete).toBe(false);
  });
  it("unpublished stages count as progress, not availability", () => {
    const c = coverage([rec({ status: "tajwid_review", segments: [{ surah: 1, from: 1, to: 7, startSec: 0, endSec: 50 }] })]);
    expect(c.surahs[0]).toMatchObject({ status: "tajwid_review", published: 0, complete: false });
    expect(coverage([rec({ status: "archived", segments: [{ surah: 1, from: 1, to: 7, startSec: 0, endSec: 50 }] })]).surahs[0].status).toBe("not_recorded");
  });
});

describe("Tracks", () => {
  it("only published, valid recordings with a streaming URL become playable", () => {
    const seg = [{ surah: 1, from: 1, to: 7, startSec: 0, endSec: 50 }];
    expect(toTrack(rec({ segments: seg }), true)?.href).toBe("/quran/surah/1");
    expect(toTrack(rec({ segments: seg, status: "approved" }), true)).toBeNull();
    expect(toTrack(rec({ segments: seg, streamingUrl: "" }), true)).toBeNull();
    expect(toTrack(rec({ segments: seg, downloadAllowed: true }), false)?.downloadable).toBe(false);
  });
  it("formats labels and times", () => {
    expect(rangeLabel({ surah: 1, from: 1, to: 7 })).toBe("Al-Fatihah");
    expect(rangeLabel({ surah: 2, from: 1, to: 5 })).toBe("Al-Baqarah 1–5");
    expect(formatTime(3725)).toBe("1:02:05");
    expect(formatTime(65)).toBe("1:05");
  });
});

import { analyseChannels, analysisWarnings } from "./analysis";
describe("Audio analysis", () => {
  it("measures peak, clipping and edge silence from PCM", () => {
    const sr = 1000;
    const ch = new Float32Array(10 * sr); // 10 s
    for (let i = 2 * sr; i < 8 * sr; i++) ch[i] = 0.5 * Math.sin(i / 3);
    ch[5000] = 1;
    const a = analyseChannels([ch], sr);
    expect(a.durationSec).toBe(10);
    expect(a.peakDb).toBe(0);
    expect(a.clippedSamples).toBe(1);
    expect(a.leadingSilenceSec).toBeCloseTo(2, 1);
    expect(a.trailingSilenceSec).toBeCloseTo(2, 1);
    expect(analysisWarnings(a).some((w) => w.includes("clipping"))).toBe(true);
  });
  it("treats an all-silent file as silent, not as an error", () => {
    const a = analyseChannels([new Float32Array(1000)], 1000);
    expect(a.peakDb).toBe(-120);
    expect(a.leadingSilenceSec).toBe(1);
  });
});
