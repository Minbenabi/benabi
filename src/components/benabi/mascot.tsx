"use client";

import { useEffect, useRef, useState } from "react";

/**
 * "Benabi" — BENABI's welcome avatar: a friendly pelita (oil lamp), the light of knowledge.
 *
 * Design rules (see docs/BENABI_AVATAR.md):
 * - An original, non-human character. Not the founder, not a family member, and never
 *   a depiction of a Prophet or any real person.
 * - Hand-coded SVG (no AI-generated imagery).
 * - Draft design — awaiting the founder's approval before wider use (merchandise, comics).
 */
export function Mascot({
  className = "",
  wave = true,
  track = true,
  title,
}: {
  className?: string;
  wave?: boolean;
  /** Eyes follow the pointer. */
  track?: boolean;
  title?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.55);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 300);
        setLook({ x: (dx / d) * 4.5 * k, y: (dy / d) * 4.5 * k });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [track]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 200 230"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* glow */}
      <circle cx="100" cy="58" r="44" fill="var(--color-sun)" opacity="0.18" />
      {/* flame */}
      <g className="bn-flicker">
        <path d="M100 6c17 22 28 38 22 57-4 13-40 13-44 0-6-19 5-35 22-57Z" fill="#ffb238" />
        <path d="M100 28c9 13 13 21 10 31-2 7-18 7-20 0-3-10 1-18 10-31Z" fill="#ffe7a0" />
      </g>
      {/* wick + cap */}
      <rect x="96" y="64" width="8" height="10" rx="2" fill="#6b4522" />
      <path d="M68 84c10-10 54-10 64 0l-4 10H72Z" fill="#e0b65a" />
      <path d="M72 94h56" stroke="#b8913f" strokeWidth="3" strokeLinecap="round" />
      {/* resting arm */}
      <path d="M58 138c-14 8-16 20-10 30" stroke="var(--color-lamp)" strokeWidth="11" strokeLinecap="round" fill="none" />
      <circle cx="49" cy="170" r="7.5" fill="#2f8f6d" />
      {/* waving arm */}
      <g className={wave ? "bn-wave" : undefined}>
        <path d="M142 136c14-6 22-18 24-34" stroke="var(--color-lamp)" strokeWidth="11" strokeLinecap="round" fill="none" />
        <circle cx="166" cy="99" r="8.5" fill="#2f8f6d" />
      </g>
      {/* body */}
      <path d="M58 104c0-12 12-12 42-12s42 0 42 12l6 58c2 22-20 34-48 34s-50-12-48-34Z" fill="var(--color-lamp)" />
      <path d="M66 110c-2 18-2 34 2 50" stroke="#2f8f6d" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.8" />
      {/* eyes */}
      <g className="bn-blink">
        <ellipse cx="82" cy="128" rx="13.5" ry="15.5" fill="#fff" />
        <ellipse cx="118" cy="128" rx="13.5" ry="15.5" fill="#fff" />
        <g style={{ transform: `translate(${look.x}px, ${look.y}px)`, transition: "transform 120ms linear" }}>
          <circle cx="82" cy="130" r="7" fill="#10241c" />
          <circle cx="118" cy="130" r="7" fill="#10241c" />
          <circle cx="84.5" cy="127" r="2.3" fill="#fff" />
          <circle cx="120.5" cy="127" r="2.3" fill="#fff" />
        </g>
      </g>
      {/* cheeks + smile */}
      <ellipse cx="68" cy="152" rx="8" ry="5" fill="var(--color-blush)" opacity="0.75" />
      <ellipse cx="132" cy="152" rx="8" ry="5" fill="var(--color-blush)" opacity="0.75" />
      <path d="M88 153c6 9 18 9 24 0" stroke="#10241c" strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* songket-style band with an 8-point star */}
      <path d="M53 172c30 9 64 9 94 0" stroke="#e0b65a" strokeWidth="6" strokeLinecap="round" fill="none" />
      <g transform="translate(100 182)" fill="#e0b65a">
        <rect x="-5" y="-5" width="10" height="10" />
        <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" />
      </g>
      {/* base */}
      <path d="M72 194h56l8 18H64Z" fill="#e0b65a" />
      <rect x="56" y="210" width="88" height="11" rx="5.5" fill="#b8913f" />
    </svg>
  );
}
