import type { AudioAnalysis } from "./types";

/**
 * Basic technical checks on decoded PCM. This is NOT an EBU R128/LUFS loudness
 * measurement and does not judge recitation quality — a human reviewer does that.
 */
export const SILENCE_DBFS = -50;
export const CLIP_LEVEL = 0.999;

const db = (v: number) => (v > 0 ? Math.max(-120, 20 * Math.log10(v)) : -120);

export function analyseChannels(channels: Float32Array[], sampleRate: number): Omit<AudioAnalysis, "analysedAt"> {
  const len = channels[0]?.length ?? 0;
  const thr = 10 ** (SILENCE_DBFS / 20);
  let peak = 0;
  let sumSq = 0;
  let clipped = 0;
  let first = -1;
  let last = -1;
  for (let i = 0; i < len; i++) {
    let loud = false;
    for (const ch of channels) {
      const a = Math.abs(ch[i]);
      if (a > peak) peak = a;
      sumSq += ch[i] * ch[i];
      if (a >= CLIP_LEVEL) clipped++;
      if (a > thr) loud = true;
    }
    if (loud) {
      if (first < 0) first = i;
      last = i;
    }
  }
  const n = len * Math.max(1, channels.length);
  const r1 = (x: number) => Math.round(x * 10) / 10;
  return {
    durationSec: r1(len / sampleRate),
    sampleRate,
    channels: channels.length,
    peakDb: r1(db(peak)),
    rmsDb: r1(db(Math.sqrt(sumSq / Math.max(1, n)))),
    clippedSamples: clipped,
    leadingSilenceSec: r1(first < 0 ? len / sampleRate : first / sampleRate),
    trailingSilenceSec: r1(last < 0 ? len / sampleRate : (len - 1 - last) / sampleRate),
  };
}

/** Human-readable warnings for the reviewer. */
export function analysisWarnings(a: Omit<AudioAnalysis, "analysedAt">): string[] {
  const w: string[] = [];
  if (a.clippedSamples > 0) w.push(`${a.clippedSamples} sampel mencecah had (clipping) — semak bahagian yang terlalu kuat.`);
  if (a.peakDb < -12) w.push("Paras puncak rendah (< −12 dBFS) — rakaman mungkin terlalu perlahan.");
  if (a.leadingSilenceSec > 5) w.push(`Senyap ${a.leadingSilenceSec}s di permulaan.`);
  if (a.trailingSilenceSec > 5) w.push(`Senyap ${a.trailingSilenceSec}s di penghujung.`);
  return w;
}
