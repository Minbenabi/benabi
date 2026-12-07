"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { formatTime, rangeLabel, surah, type Track } from "@/lib/quran/model";

/**
 * BENABI QURAN — persistent audio player.
 *
 * Lives in the root layout, so playback continues across client-side navigation.
 * Rules: never autoplays (play() is only called from a user action, or to continue
 * a queue the listener started); no fake waveform; no added sounds or music.
 * Listening state is kept in localStorage on this device only.
 */

const KEY = "benabi.quran.v1";
type Repeat = "off" | "track" | "queue";
type Saved = { id: string; title: string; href: string };
type Sleep = { kind: "minutes"; until: number } | { kind: "end" } | null;
type Hafazan = { seg: number; total: number; left: number; gapSec: number } | null;

type Ctx = {
  track: Track | null;
  queue: Track[];
  playing: boolean;
  loading: boolean;
  current: number;
  duration: number;
  error: string;
  volume: number;
  muted: boolean;
  rate: number;
  repeat: Repeat;
  autoNext: boolean;
  sleep: Sleep;
  hafazan: Hafazan;
  recent: Saved[];
  favourites: Saved[];
  play: (t: Track, queue?: Track[]) => void;
  toggle: () => void;
  seek: (sec: number) => void;
  skip: (delta: number) => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setRate: (r: number) => void;
  setRepeat: (r: Repeat) => void;
  setAutoNext: (v: boolean) => void;
  setSleep: (s: Sleep) => void;
  startHafazan: (seg: number, total: number, gapSec: number) => void;
  stopHafazan: () => void;
  isFavourite: (id: string) => boolean;
  toggleFavourite: (t: Track) => void;
  openFull: () => void;
  close: () => void;
};

const PlayerCtx = createContext<Ctx | null>(null);
export function usePlayer() {
  const c = useContext(PlayerCtx);
  if (!c) throw new Error("usePlayer outside QuranPlayerProvider");
  return c;
}

type Store = {
  track?: Track | null;
  queue?: Track[];
  position?: number;
  volume?: number;
  rate?: number;
  repeat?: Repeat;
  autoNext?: boolean;
  recent?: Saved[];
  favourites?: Saved[];
};
function load(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as Store;
  } catch {
    return {};
  }
}
function save(patch: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...load(), ...patch }));
  } catch {}
}

export function QuranPlayerProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");
  const [volume, setVol] = useState(1);
  const [muted, setMuted] = useState(false);
  const [rate, setRt] = useState(1);
  const [repeat, setRep] = useState<Repeat>("off");
  const [autoNext, setAuto] = useState(true);
  const [sleep, setSleepState] = useState<Sleep>(null);
  const [hafazan, setHafazan] = useState<Hafazan>(null);
  const [recent, setRecent] = useState<Saved[]>([]);
  const [favourites, setFavourites] = useState<Saved[]>([]);
  const [full, setFull] = useState(false);
  const pendingSeek = useRef<number | null>(null);
  const gapTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastSave = useRef(0);

  // Restore the last session — paused. Never autoplay.
  useEffect(() => {
    const s = load();
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage */
    if (s.track?.src) {
      setTrack(s.track);
      setQueue(s.queue?.length ? s.queue : [s.track]);
      pendingSeek.current = s.position ?? 0;
      setCurrent(s.position ?? 0);
      setDuration(s.track.durationSec || 0);
    }
    if (typeof s.volume === "number") setVol(s.volume);
    if (typeof s.rate === "number") setRt(s.rate);
    if (s.repeat) setRep(s.repeat);
    if (typeof s.autoNext === "boolean") setAuto(s.autoNext);
    setRecent(s.recent ?? []);
    setFavourites(s.favourites ?? []);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.volume = volume;
    a.muted = muted;
    a.playbackRate = rate;
  }, [volume, muted, rate, track]);

  const index = track ? queue.findIndex((q) => q.id === track.id) : -1;

  const start = useCallback((t: Track, q?: Track[]) => {
    const a = audio.current;
    if (!a) return;
    clearTimeout(gapTimer.current);
    setHafazan(null);
    setError("");
    const nextQueue = q?.length ? q : [t];
    setQueue(nextQueue);
    if (a.dataset.id !== t.id) {
      a.src = t.src;
      a.dataset.id = t.id;
      setCurrent(0);
      setDuration(t.durationSec || 0);
      pendingSeek.current = null;
    }
    setTrack(t);
    const item = { id: t.id, title: t.title, href: t.href };
    setRecent((r) => {
      const nr = [item, ...r.filter((x) => x.id !== t.id)].slice(0, 12);
      save({ track: t, queue: nextQueue, recent: nr });
      return nr;
    });
    a.playbackRate = rate;
    setLoading(true);
    a.play().catch((e: Error) => {
      setLoading(false);
      if (e.name !== "AbortError") setError("Audio tidak dapat dimainkan. Semak sambungan internet anda.");
    });
  }, [rate]);

  const ensureSrc = useCallback(() => {
    const a = audio.current;
    if (a && track && a.dataset.id !== track.id) {
      a.src = track.src;
      a.dataset.id = track.id;
    }
  }, [track]);

  const toggle = useCallback(() => {
    const a = audio.current;
    if (!a || !track) return;
    if (a.paused) {
      ensureSrc();
      setLoading(true);
      a.play().catch(() => {
        setLoading(false);
        setError("Audio tidak dapat dimainkan. Semak sambungan internet anda.");
      });
    } else {
      a.pause();
      clearTimeout(gapTimer.current);
    }
  }, [track, ensureSrc]);

  const seek = useCallback((sec: number) => {
    const a = audio.current;
    if (!a) return;
    const d = Number.isFinite(a.duration) ? a.duration : duration;
    const t = Math.max(0, Math.min(sec, d || sec));
    if (a.readyState === 0) pendingSeek.current = t;
    else a.currentTime = t;
    setCurrent(t);
  }, [duration]);

  const playAt = useCallback((i: number) => {
    const t = queue[i];
    if (t) start(t, queue);
  }, [queue, start]);
  const next = useCallback(() => {
    if (index >= 0 && index < queue.length - 1) playAt(index + 1);
    else if (repeat === "queue" && queue.length) playAt(0);
  }, [index, queue.length, playAt, repeat]);
  const prev = useCallback(() => {
    const a = audio.current;
    if (a && a.currentTime > 5) return seek(0);
    if (index > 0) playAt(index - 1);
    else seek(0);
  }, [index, playAt, seek]);

  // Audio element events.
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const onTime = () => {
      setCurrent(a.currentTime);
      const now = Date.now();
      if (now - lastSave.current > 5000) {
        lastSave.current = now;
        save({ position: a.currentTime });
      }
    };
    const onMeta = () => {
      if (Number.isFinite(a.duration)) setDuration(a.duration);
      if (pendingSeek.current != null) {
        a.currentTime = pendingSeek.current;
        pendingSeek.current = null;
      }
    };
    const onPlay = () => setPlaying(true);
    const onPlaying = () => setLoading(false);
    const onWaiting = () => setLoading(true);
    const onPause = () => {
      setPlaying(false);
      setLoading(false);
      save({ position: a.currentTime });
    };
    const onError = () => {
      if (!a.getAttribute("src")) return;
      setLoading(false);
      setPlaying(false);
      setError("Fail audio tidak dapat dimuatkan. Ia mungkin telah dikemas kini — sila cuba semula dari halaman surah.");
    };
    const onEnded = () => {
      save({ position: 0 });
      if (sleep?.kind === "end") {
        setSleepState(null);
        return;
      }
      if (repeat === "track") {
        a.currentTime = 0;
        a.play().catch(() => {});
      } else if (autoNext && index >= 0 && index < queue.length - 1) playAt(index + 1);
      else if (repeat === "queue" && queue.length > 1) playAt(0);
    };
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("play", onPlay);
    a.addEventListener("playing", onPlaying);
    a.addEventListener("waiting", onWaiting);
    a.addEventListener("pause", onPause);
    a.addEventListener("error", onError);
    a.addEventListener("ended", onEnded);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("play", onPlay);
      a.removeEventListener("playing", onPlaying);
      a.removeEventListener("waiting", onWaiting);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("error", onError);
      a.removeEventListener("ended", onEnded);
    };
  }, [sleep, repeat, autoNext, index, queue.length, playAt]);

  // Sleep timer (minutes).
  useEffect(() => {
    if (sleep?.kind !== "minutes") return;
    const id = setTimeout(() => {
      audio.current?.pause();
      setSleepState(null);
    }, Math.max(0, sleep.until - Date.now()));
    return () => clearTimeout(id);
  }, [sleep]);

  // Hafazan: repeat one human-timestamped segment N times with a pause between repeats.
  useEffect(() => {
    if (!hafazan || !track || !playing) return;
    const seg = track.segments[hafazan.seg];
    if (!seg) return;
    const id = setInterval(() => {
      const a = audio.current;
      if (!a || a.currentTime < seg.endSec - 0.05) return;
      a.pause();
      if (hafazan.left > 1) {
        setHafazan({ ...hafazan, left: hafazan.left - 1 });
        gapTimer.current = setTimeout(() => {
          a.currentTime = seg.startSec;
          a.play().catch(() => {});
        }, hafazan.gapSec * 1000);
      } else {
        setHafazan(null);
      }
    }, 50);
    return () => clearInterval(id);
  }, [hafazan, track, playing]);

  const startHafazan = useCallback((segIdx: number, total: number, gapSec: number) => {
    const a = audio.current;
    const seg = track?.segments[segIdx];
    if (!a || !seg) return;
    clearTimeout(gapTimer.current);
    ensureSrc();
    setHafazan({ seg: segIdx, total, left: total, gapSec });
    if (a.readyState === 0) pendingSeek.current = seg.startSec;
    else a.currentTime = seg.startSec;
    a.play().catch(() => {});
  }, [track, ensureSrc]);

  // Media Session API (lock screen / headset controls where the platform supports it).
  useEffect(() => {
    if (!("mediaSession" in navigator) || !track) return;
    const s = surah(track.segments[0]?.surah ?? 0);
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.subtitle,
      album: s ? `BENABI QURAN · ${s.arabic}` : "BENABI QURAN",
      artwork: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
    });
    const set = (k: MediaSessionAction, fn: MediaSessionActionHandler | null) => {
      try {
        navigator.mediaSession.setActionHandler(k, fn);
      } catch {}
    };
    set("play", () => toggle());
    set("pause", () => toggle());
    set("previoustrack", () => prev());
    set("nexttrack", index < queue.length - 1 ? () => next() : null);
    set("seekbackward", (d) => seek((audio.current?.currentTime ?? 0) - (d.seekOffset ?? 10)));
    set("seekforward", (d) => seek((audio.current?.currentTime ?? 0) + (d.seekOffset ?? 10)));
    set("seekto", (d) => d.seekTime != null && seek(d.seekTime));
  }, [track, toggle, prev, next, seek, index, queue.length]);
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.playbackState = track ? (playing ? "playing" : "paused") : "none";
    if (duration > 0 && Number.isFinite(duration)) {
      try {
        navigator.mediaSession.setPositionState({ duration, position: Math.min(current, duration), playbackRate: rate });
      } catch {}
    }
  }, [playing, track, current, duration, rate]);

  const value: Ctx = {
    track, queue, playing, loading, current, duration, error, volume, muted, rate, repeat, autoNext, sleep, hafazan, recent, favourites,
    play: start,
    toggle,
    seek,
    skip: (d) => seek((audio.current?.currentTime ?? current) + d),
    next,
    prev,
    setVolume: (v) => { setVol(v); setMuted(false); save({ volume: v }); },
    toggleMute: () => setMuted((m) => !m),
    setRate: (r) => { setRt(r); save({ rate: r }); },
    setRepeat: (r) => { setRep(r); save({ repeat: r }); },
    setAutoNext: (v) => { setAuto(v); save({ autoNext: v }); },
    setSleep: setSleepState,
    startHafazan,
    stopHafazan: () => { clearTimeout(gapTimer.current); setHafazan(null); },
    isFavourite: (id) => favourites.some((f) => f.id === id),
    toggleFavourite: (t) =>
      setFavourites((f) => {
        const nf = f.some((x) => x.id === t.id) ? f.filter((x) => x.id !== t.id) : [{ id: t.id, title: t.title, href: t.href }, ...f];
        save({ favourites: nf });
        return nf;
      }),
    openFull: () => setFull(true),
    close: () => {
      const a = audio.current;
      a?.pause();
      a?.removeAttribute("src");
      if (a) delete a.dataset.id;
      a?.load();
      clearTimeout(gapTimer.current);
      setHafazan(null);
      setFull(false);
      setTrack(null);
      setError("");
      save({ track: null, queue: [], position: 0 });
    },
  };

  return (
    <PlayerCtx.Provider value={value}>
      {children}
      {/* preload="none": nothing is fetched until the listener presses play. */}
      <audio ref={audio} preload="none" />
      {track && <div aria-hidden className="h-[76px]" />}
      {track && <MiniPlayer />}
      {track && full && <FullPlayer onClose={() => setFull(false)} />}
    </PlayerCtx.Provider>
  );
}

/* ───────────────────────── UI ───────────────────────── */

const I = {
  play: "M7 5v14l12-7z",
  pause: "M7 5h4v14H7zM13 5h4v14h-4z",
  prev: "M6 5h2v14H6zM20 5v14L9 12z",
  next: "M16 5h2v14h-2zM4 5v14l11-7z",
  up: "M6 15l6-6 6 6",
  close: "M6 6l12 12M18 6 6 18",
  vol: "M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 0 1 0 7",
  mute: "M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6",
  heart: "M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10Z",
};
const Svg = ({ d, fill, className = "h-5 w-5" }: { d: string; fill?: boolean; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="1.6" aria-hidden>
    <path d={d} />
  </svg>
);

function PlayToggle({ big }: { big?: boolean }) {
  const p = usePlayer();
  const size = big ? "h-16 w-16" : "h-11 w-11";
  return (
    <button
      onClick={p.toggle}
      aria-label={p.playing ? "Jeda" : "Main"}
      className={`inline-flex ${size} shrink-0 items-center justify-center rounded-full bg-gold text-emerald-deep transition-transform hover:scale-[1.03]`}
    >
      {p.loading && p.playing ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-deep/30 border-t-emerald-deep" aria-hidden />
      ) : (
        <Svg d={p.playing ? I.pause : I.play} fill className={big ? "h-7 w-7" : "h-5 w-5"} />
      )}
    </button>
  );
}

function Seek({ compact }: { compact?: boolean }) {
  const p = usePlayer();
  const d = p.duration || p.track?.durationSec || 0;
  return (
    <div className={compact ? "" : "grid gap-2"}>
      <input
        type="range"
        min={0}
        max={Math.max(1, d)}
        step={0.1}
        value={Math.min(p.current, d || p.current)}
        onChange={(e) => p.seek(Number(e.target.value))}
        aria-label="Kedudukan audio"
        aria-valuetext={`${formatTime(p.current)} daripada ${formatTime(d)}`}
        className="quran-range w-full"
        style={{ ["--pct" as string]: `${d ? (p.current / d) * 100 : 0}%` }}
      />
      {!compact && (
        <div className="flex justify-between text-xs tabular-nums text-ivory/60">
          <span>{formatTime(p.current)}</span>
          <span>{formatTime(d)}</span>
        </div>
      )}
    </div>
  );
}

function MiniPlayer() {
  const p = usePlayer();
  const t = p.track!;
  const s = surah(t.segments[0]?.surah ?? 0);
  return (
    <section aria-label="Pemain audio al-Quran" className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/20 bg-emerald-deep text-ivory">
      <Seek compact />
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-3 px-4 sm:px-8">
        <PlayToggle />
        <button onClick={p.openFull} className="min-w-0 flex-1 text-left" aria-label="Buka pemain penuh">
          <span className="block truncate text-sm font-medium">{t.title}</span>
          <span className="block truncate text-xs text-ivory/60">
            {p.error ? <span className="text-[#f3b7a8]">{p.error}</span> : `${t.subtitle} · ${formatTime(p.current)} / ${formatTime(p.duration || t.durationSec)}`}
          </span>
        </button>
        {s && <span lang="ar" dir="rtl" className="hidden font-jawi text-2xl text-gold md:block">{s.arabic}</span>}
        <div className="flex items-center">
          <button onClick={p.prev} aria-label="Sebelumnya" className="hidden h-10 w-10 items-center justify-center text-ivory/70 hover:text-ivory sm:inline-flex"><Svg d={I.prev} fill /></button>
          <button onClick={p.next} aria-label="Seterusnya" disabled={p.queue.findIndex((q) => q.id === t.id) >= p.queue.length - 1 && p.repeat !== "queue"} className="hidden h-10 w-10 items-center justify-center text-ivory/70 hover:text-ivory disabled:opacity-30 sm:inline-flex"><Svg d={I.next} fill /></button>
          <button onClick={p.openFull} aria-label="Buka pemain penuh" className="inline-flex h-10 w-10 items-center justify-center text-ivory/70 hover:text-ivory"><Svg d={I.up} /></button>
          <button onClick={p.close} aria-label="Tutup pemain" className="inline-flex h-10 w-10 items-center justify-center text-ivory/50 hover:text-ivory"><Svg d={I.close} className="h-4 w-4" /></button>
        </div>
      </div>
    </section>
  );
}

const SPEEDS = [0.75, 1, 1.25, 1.5];

function FullPlayer({ onClose }: { onClose: () => void }) {
  const p = usePlayer();
  const t = p.track!;
  const s = surah(t.segments[0]?.surah ?? 0);
  const [focus, setFocus] = useState(false);
  const [tab, setTab] = useState<"tetapan" | "hafazan" | "senarai">("tetapan");
  const [seg, setSeg] = useState(0);
  const [count, setCount] = useState(3);
  const [gap, setGap] = useState(2);
  const [custom, setCustom] = useState(20);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON" && (e.target as HTMLElement).tagName !== "INPUT") {
        e.preventDefault();
        p.toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sleepAt = p.sleep?.kind === "minutes" ? new Date(p.sleep.until).toLocaleTimeString("ms-MY", { hour: "2-digit", minute: "2-digit" }) : null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Pemain al-Quran" className="fixed inset-0 z-[60] overflow-y-auto bg-emerald-deep text-ivory">
      <div className="mx-auto flex min-h-full max-w-3xl flex-col px-5 pt-5 pb-10 sm:px-8">
        <div className="flex items-center justify-between">
          <p className="text-[0.7rem] tracking-[0.28em] text-gold uppercase">BENABI QURAN</p>
          <div className="flex items-center gap-1">
            <button onClick={() => setFocus((f) => !f)} aria-pressed={focus} className="rounded-full px-3 py-1.5 text-xs text-ivory/70 hover:text-ivory">
              {focus ? "Keluar mod fokus" : "Mod fokus"}
            </button>
            <button ref={closeBtn} onClick={onClose} aria-label="Kecilkan pemain" className="inline-flex h-10 w-10 items-center justify-center text-ivory/70 hover:text-ivory">
              <Svg d={I.close} />
            </button>
          </div>
        </div>

        <div className={`flex flex-col items-center text-center ${focus ? "flex-1 justify-center" : "mt-12"}`}>
          {s && <p lang="ar" dir="rtl" className="font-jawi text-6xl leading-tight text-gold sm:text-7xl">{s.arabic}</p>}
          <h2 className="mt-6 font-serif text-3xl sm:text-4xl">{t.title}</h2>
          <p className="mt-2 text-sm text-ivory/60">Bacaan oleh {t.subtitle}</p>
          {p.hafazan && (
            <p className="mt-3 text-sm text-gold" aria-live="polite">
              Ulangan hafazan: {p.hafazan.total - p.hafazan.left + 1} / {p.hafazan.total} · {rangeLabel(t.segments[p.hafazan.seg])}
            </p>
          )}
          {p.error && <p role="alert" className="mt-4 max-w-md text-sm text-[#f3b7a8]">{p.error}</p>}
        </div>

        <div className="mt-10 w-full">
          <Seek />
          <div className="mt-6 flex items-center justify-center gap-5">
            <button onClick={() => p.skip(-10)} className="text-xs text-ivory/70 hover:text-ivory" aria-label="Undur 10 saat">−10s</button>
            <button onClick={p.prev} aria-label="Sebelumnya" className="text-ivory/80 hover:text-ivory"><Svg d={I.prev} fill className="h-6 w-6" /></button>
            <PlayToggle big />
            <button onClick={p.next} aria-label="Seterusnya" className="text-ivory/80 hover:text-ivory"><Svg d={I.next} fill className="h-6 w-6" /></button>
            <button onClick={() => p.skip(10)} className="text-xs text-ivory/70 hover:text-ivory" aria-label="Maju 10 saat">+10s</button>
          </div>
        </div>

        {!focus && (
          <div className="mt-12">
            <div className="flex gap-6 border-b border-ivory/15 text-sm" role="tablist">
              {(["tetapan", "hafazan", "senarai"] as const).map((k) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`-mb-px border-b pb-3 capitalize ${tab === k ? "border-gold text-ivory" : "border-transparent text-ivory/55 hover:text-ivory"}`}>
                  {k === "senarai" ? "Senarai main" : k}
                </button>
              ))}
            </div>

            {tab === "tetapan" && (
              <dl className="divide-y divide-ivory/10 text-sm">
                <Row label="Kelajuan">
                  {SPEEDS.map((r) => (
                    <Chip key={r} on={p.rate === r} onClick={() => p.setRate(r)}>{r}×</Chip>
                  ))}
                </Row>
                <Row label="Ulang">
                  <Chip on={p.repeat === "off"} onClick={() => p.setRepeat("off")}>Tiada</Chip>
                  <Chip on={p.repeat === "track"} onClick={() => p.setRepeat("track")}>Trek ini</Chip>
                  <Chip on={p.repeat === "queue"} onClick={() => p.setRepeat("queue")}>Senarai main</Chip>
                </Row>
                <Row label="Auto seterusnya">
                  <Chip on={p.autoNext} onClick={() => p.setAutoNext(!p.autoNext)}>{p.autoNext ? "Hidup" : "Mati"}</Chip>
                </Row>
                <Row label="Kelantangan">
                  <button onClick={p.toggleMute} aria-label={p.muted ? "Nyahbisu" : "Bisu"} className="text-ivory/80"><Svg d={p.muted ? I.mute : I.vol} /></button>
                  <input type="range" min={0} max={1} step={0.05} value={p.muted ? 0 : p.volume} onChange={(e) => p.setVolume(Number(e.target.value))} aria-label="Kelantangan" className="quran-range w-40" style={{ ["--pct" as string]: `${(p.muted ? 0 : p.volume) * 100}%` }} />
                </Row>
                <Row label="Pemasa tidur">
                  {[15, 30, 45, 60].map((m) => (
                    <Chip key={m} on={false} onClick={() => p.setSleep({ kind: "minutes", until: Date.now() + m * 60000 })}>{m} min</Chip>
                  ))}
                  <span className="inline-flex items-center gap-1">
                    <input type="number" min={1} max={240} value={custom} onChange={(e) => setCustom(Number(e.target.value))} aria-label="Minit tersuai" className="w-16 rounded-md border border-ivory/20 bg-transparent px-2 py-1 text-ivory" />
                    <Chip on={false} onClick={() => custom > 0 && p.setSleep({ kind: "minutes", until: Date.now() + custom * 60000 })}>Set</Chip>
                  </span>
                  <Chip on={p.sleep?.kind === "end"} onClick={() => p.setSleep({ kind: "end" })}>Hujung trek</Chip>
                  {p.sleep && (
                    <button onClick={() => p.setSleep(null)} className="text-xs text-gold underline underline-offset-4">
                      Batal{sleepAt ? ` (berhenti pada ${sleepAt})` : " (hujung trek)"}
                    </button>
                  )}
                </Row>
                <Row label="Kegemaran">
                  <Chip on={p.isFavourite(t.id)} onClick={() => p.toggleFavourite(t)}>
                    <Svg d={I.heart} fill={p.isFavourite(t.id)} className="h-4 w-4" /> {p.isFavourite(t.id) ? "Disimpan" : "Simpan"}
                  </Chip>
                </Row>
              </dl>
            )}

            {tab === "hafazan" && (
              <div className="grid gap-5 pt-6 text-sm">
                <p className="text-ivory/65">
                  Ulang satu bahagian bacaan beberapa kali dengan jeda di antara ulangan. Bahagian ditentukan oleh cap masa yang disemak secara manual
                  oleh pasukan BENABI. Ulangan ayat demi ayat hanya akan ditawarkan apabila cap masa setiap ayat telah disahkan.
                </p>
                <label className="grid gap-1.5">
                  <span className="text-ivory/60">Bahagian</span>
                  <select value={seg} onChange={(e) => setSeg(Number(e.target.value))} className="rounded-md border border-ivory/20 bg-emerald-deep px-3 py-2">
                    {t.segments.map((x, i) => (
                      <option key={i} value={i}>{rangeLabel(x)} ({formatTime(x.startSec)}–{formatTime(x.endSec)})</option>
                    ))}
                  </select>
                </label>
                <div className="flex flex-wrap gap-6">
                  <label className="grid gap-1.5">
                    <span className="text-ivory/60">Bilangan ulangan</span>
                    <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Math.max(1, Number(e.target.value)))} className="w-24 rounded-md border border-ivory/20 bg-transparent px-3 py-2" />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-ivory/60">Jeda (saat)</span>
                    <input type="number" min={0} max={30} value={gap} onChange={(e) => setGap(Math.max(0, Number(e.target.value)))} className="w-24 rounded-md border border-ivory/20 bg-transparent px-3 py-2" />
                  </label>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => p.startHafazan(seg, count, gap)} className="rounded-full bg-gold px-5 py-2.5 font-medium text-emerald-deep">Mula ulangan</button>
                  {p.hafazan && <button onClick={p.stopHafazan} className="rounded-full border border-ivory/25 px-5 py-2.5">Henti</button>}
                </div>
              </div>
            )}

            {tab === "senarai" && (
              <ol className="divide-y divide-ivory/10 pt-2 text-sm">
                {p.queue.map((q, i) => (
                  <li key={q.id}>
                    <button onClick={() => p.play(q, p.queue)} aria-current={q.id === t.id} className={`flex w-full items-center gap-4 py-3 text-left ${q.id === t.id ? "text-gold" : "text-ivory/80 hover:text-ivory"}`}>
                      <span className="w-6 text-xs tabular-nums text-ivory/40">{i + 1}</span>
                      <span className="flex-1">{q.title}</span>
                      <span className="text-xs tabular-nums text-ivory/40">{formatTime(q.durationSec)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}

            <p className="mt-10 text-xs text-ivory/45">
              Rakaman asli oleh {t.subtitle}. Tiada muzik atau bunyi tambahan. <Link href={t.href} onClick={onClose} className="underline underline-offset-4">Buka halaman trek</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
      <dt className="w-36 text-ivory/55">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2">{children}</dd>
    </div>
  );
}
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs ${on ? "border-gold text-gold" : "border-ivory/20 text-ivory/75 hover:border-ivory/50"}`}>
      {children}
    </button>
  );
}

/** Used by server-rendered pages: starts playback only when pressed. */
export function PlayButton({ track, queue, label = "Main", className = "" }: { track: Track; queue?: Track[]; label?: string; className?: string }) {
  const p = usePlayer();
  const isThis = p.track?.id === track.id;
  return (
    <button
      onClick={() => (isThis ? p.toggle() : p.play(track, queue))}
      aria-label={`${isThis && p.playing ? "Jeda" : label}: ${track.title}`}
      className={`inline-flex items-center gap-2 ${className}`}
    >
      <Svg d={isThis && p.playing ? I.pause : I.play} fill className="h-4 w-4" />
      <span>{isThis && p.playing ? "Jeda" : label}</span>
    </button>
  );
}

/** "Continue listening" + recents/favourites from this device. */
export function ContinueListening() {
  const p = usePlayer();
  if (!p.track && !p.recent.length && !p.favourites.length)
    return <p className="text-sm text-ivory/55">Belum ada sejarah pendengaran pada peranti ini.</p>;
  return (
    <div className="grid gap-6 text-sm">
      {p.track && (
        <div>
          <p className="text-ivory/55">Sambung mendengar</p>
          <button onClick={p.toggle} className="mt-2 inline-flex items-center gap-3 text-left text-lg text-ivory hover:text-gold">
            <Svg d={p.playing ? I.pause : I.play} fill className="h-5 w-5" />
            {p.track.title} <span className="text-sm text-ivory/50">· {formatTime(p.current)}</span>
          </button>
        </div>
      )}
      {p.favourites.length > 0 && (
        <div>
          <p className="text-ivory/55">Kegemaran</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {p.favourites.map((f) => <li key={f.id}><Link href={f.href} className="underline decoration-gold/50 underline-offset-4 hover:text-gold">{f.title}</Link></li>)}
          </ul>
        </div>
      )}
      {p.recent.length > 0 && (
        <div>
          <p className="text-ivory/55">Baru didengar</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {p.recent.slice(0, 6).map((f) => <li key={f.id}><Link href={f.href} className="underline decoration-gold/50 underline-offset-4 hover:text-gold">{f.title}</Link></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
