/**
 * Hand-coded cartoon illustrations for the youth-facing homepage.
 * Rules: objects and scenery only — no people, no faces other than the Benabi lamp,
 * nothing AI-generated. Colours from the playful tokens in globals.css.
 */

const Star = ({ x, y, r = 4, delay = 0 }: { x: number; y: number; r?: number; delay?: number }) => (
  <path
    className="bn-twinkle"
    style={{ animationDelay: `${delay}s` }}
    transform={`translate(${x} ${y})`}
    d={`M0 ${-r * 2}L${r * 0.5} ${-r * 0.5}L${r * 2} 0L${r * 0.5} ${r * 0.5}L0 ${r * 2}L${-r * 0.5} ${r * 0.5}L${-r * 2} 0L${-r * 0.5} ${-r * 0.5}Z`}
    fill="var(--color-sun)"
  />
);

/** Night-to-dawn scene: crescent, stars, wau kite, mosque on a hill, floating books. */
export function HeroScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 520" className={className} aria-hidden>
      <defs>
        <linearGradient id="bn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f3d31" />
          <stop offset="0.65" stopColor="#1d6b52" />
          <stop offset="1" stopColor="#3ccf91" />
        </linearGradient>
        <clipPath id="bn-blob">
          <path d="M280 10c120 0 250 60 268 190 18 132-58 286-206 312-150 26-300-30-330-170C-18 200 80 10 280 10Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#bn-blob)">
        <rect width="560" height="520" fill="url(#bn-sky)" />
        {/* crescent */}
        <circle cx="430" cy="110" r="44" fill="#ffe7a0" />
        <circle cx="450" cy="96" r="40" fill="#164f3e" />
        {/* stars */}
        <Star x={120} y={90} r={5} />
        <Star x={200} y={50} r={3.5} delay={0.8} />
        <Star x={330} y={70} r={4} delay={1.6} />
        <Star x={500} y={210} r={3} delay={0.4} />
        <Star x={80} y={200} r={3} delay={2.1} />
        <Star x={380} y={180} r={2.5} delay={1.1} />
        {/* back hill + mosque */}
        <path d="M0 360c80-50 170-70 260-60s170 50 300 20v200H0Z" fill="#2f8f6d" />
        <g transform="translate(340 236)" fill="#e0b65a">
          <rect x="-46" y="40" width="92" height="46" rx="4" />
          <path d="M-36 42c0-34 72-34 72 0Z" />
          <rect x="-2" y="-6" width="4" height="14" />
          <circle cx="0" cy="-10" r="4" />
          <rect x="54" y="0" width="12" height="86" rx="3" />
          <path d="M52 2l8-18 8 18Z" />
          <rect x="-10" y="58" width="20" height="28" rx="10" fill="#0f3d31" />
        </g>
        {/* front hill */}
        <path d="M0 410c120-40 230-36 330-14s160 30 230 6v118H0Z" fill="#3ccf91" />
        <path d="M0 450c140-26 300-24 560 6v64H0Z" fill="#7de0b4" />
        {/* little palms */}
        <g fill="#1d6b52">
          <rect x="92" y="352" width="6" height="56" rx="3" />
          <path d="M95 352c-20-16-40-12-48-2 16-6 30-4 48 2Zm0 0c18-18 40-16 50-6-16-4-32-2-50 6Zm0 0c-4-22 8-36 20-38-10 8-16 20-20 38Z" />
        </g>
      </g>
      {/* wau kite (outside the clip so it can fly past the edge) */}
      <g className="bn-drift" style={{ transformOrigin: "120px 120px" }}>
        <path d="M70 40 150 60 120 140 60 110Z" fill="var(--color-coral)" />
        <path d="M70 40 120 140M150 60 60 110" stroke="#fff" strokeWidth="2.5" opacity="0.8" />
        <circle cx="104" cy="88" r="10" fill="var(--color-sun)" />
        <path d="M120 140c10 30-10 50 6 80s-6 46 4 70" stroke="#fff" strokeWidth="2" fill="none" strokeDasharray="4 6" opacity="0.7" />
      </g>
      {/* floating books */}
      <g className="bn-float" style={{ animationDelay: "-1.5s" }}>
        <g transform="translate(470 300) rotate(-12)">
          <rect x="-34" y="-22" width="68" height="44" rx="6" fill="var(--color-grape)" />
          <rect x="-30" y="-18" width="60" height="36" rx="4" fill="#fff" />
          <path d="M0 -18v36" stroke="var(--color-grape)" strokeWidth="3" />
          <path d="M-22 -6h14M-22 2h14M8 -6h14M8 2h14" stroke="#c9c2f8" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
      <g className="bn-float" style={{ animationDelay: "-3s" }}>
        <g transform="translate(70 300) rotate(10)">
          <rect x="-26" y="-34" width="52" height="68" rx="6" fill="var(--color-sky)" />
          <rect x="-18" y="-26" width="36" height="20" rx="3" fill="#fff" opacity="0.9" />
          <circle cx="0" cy="16" r="9" fill="var(--color-sun)" />
        </g>
      </g>
    </svg>
  );
}

type ArtKind = "quran" | "turath" | "jawi" | "academy" | "innovations" | "research";

/** Small spot illustrations for the adventure cards. */
export function CardArt({ kind, className = "" }: { kind: ArtKind; className?: string }) {
  return (
    <svg viewBox="0 0 120 100" className={`bn-card-art ${className}`} aria-hidden>
      {kind === "quran" && (
        <>
          <ellipse cx="60" cy="86" rx="44" ry="8" fill="#000" opacity="0.08" />
          {/* rehal (book stand) with an open book */}
          <path d="M22 80 60 58 98 80" stroke="#8a5a2b" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M34 82 60 66 86 82" stroke="#b07a3f" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M60 30c-14-8-30-8-40-2v36c10-6 26-6 40 2Z" fill="#fff" stroke="#1d6b52" strokeWidth="3" />
          <path d="M60 30c14-8 30-8 40-2v36c-10-6-26-6-40 2Z" fill="#fff" stroke="#1d6b52" strokeWidth="3" />
          <path d="M60 30v36" stroke="#1d6b52" strokeWidth="3" />
          <Star x={98} y={18} r={3.5} />
          <Star x={22} y={16} r={2.5} delay={1} />
        </>
      )}
      {kind === "turath" && (
        <>
          <rect x="14" y="40" width="58" height="46" rx="6" fill="#fff" stroke="#10241c" strokeWidth="3" transform="rotate(-6 43 63)" />
          <path d="M22 18h66a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H54l-14 12 2-12H22a10 10 0 0 1-10-10V28a10 10 0 0 1 10-10Z" fill="var(--color-sun)" stroke="#10241c" strokeWidth="3" />
          <circle cx="40" cy="38" r="4" fill="#10241c" />
          <circle cx="55" cy="38" r="4" fill="#10241c" />
          <circle cx="70" cy="38" r="4" fill="#10241c" />
          <path d="M80 70l14-6 4 14-14 6Z" fill="var(--color-coral)" stroke="#10241c" strokeWidth="3" />
        </>
      )}
      {kind === "jawi" && (
        <>
          <rect x="12" y="30" width="44" height="44" rx="10" fill="var(--color-mint)" transform="rotate(-8 34 52)" />
          <rect x="62" y="22" width="44" height="44" rx="10" fill="var(--color-sky)" transform="rotate(7 84 44)" />
          <text x="34" y="62" textAnchor="middle" fontSize="30" fill="#0f3d31" style={{ fontFamily: "var(--font-jawi)" }}>ج</text>
          <text x="84" y="54" textAnchor="middle" fontSize="30" fill="#0f3d31" style={{ fontFamily: "var(--font-jawi)" }}>ڤ</text>
          <rect x="40" y="70" width="44" height="22" rx="8" fill="var(--color-sun)" />
          <text x="62" y="86" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f3d31">ABC</text>
        </>
      )}
      {kind === "academy" && (
        <>
          <path d="M60 18 108 38 60 58 12 38Z" fill="#10241c" />
          <path d="M30 46v20c0 8 14 14 30 14s30-6 30-14V46L60 58Z" fill="var(--color-grape)" />
          <path d="M100 41v26" stroke="var(--color-sun)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="100" cy="70" r="6" fill="var(--color-sun)" />
          <Star x={18} y={78} r={3} />
        </>
      )}
      {kind === "innovations" && (
        <>
          <rect x="38" y="12" width="44" height="78" rx="9" fill="#10241c" />
          <rect x="43" y="20" width="34" height="58" rx="4" fill="var(--color-sky)" />
          <rect x="48" y="28" width="24" height="8" rx="3" fill="#fff" />
          <rect x="48" y="42" width="10" height="10" rx="3" fill="var(--color-sun)" />
          <rect x="62" y="42" width="10" height="10" rx="3" fill="var(--color-coral)" />
          <rect x="48" y="56" width="24" height="14" rx="3" fill="var(--color-mint)" />
          <path d="M96 30c8 6 8 18 0 24M104 24c12 10 12 26 0 36" stroke="var(--color-coral)" strokeWidth="4" strokeLinecap="round" fill="none" />
        </>
      )}
      {kind === "research" && (
        <>
          <rect x="16" y="20" width="56" height="70" rx="6" fill="#fff" stroke="#10241c" strokeWidth="3" />
          <path d="M26 36h36M26 46h36M26 56h22" stroke="#c7c2b5" strokeWidth="4" strokeLinecap="round" />
          <circle cx="76" cy="58" r="18" fill="var(--color-sky)" fillOpacity="0.35" stroke="#10241c" strokeWidth="5" />
          <path d="M89 71 104 86" stroke="#10241c" strokeWidth="8" strokeLinecap="round" />
          <Star x={102} y={22} r={3.5} />
        </>
      )}
    </svg>
  );
}

/** Wavy divider between sections. `flip` turns it upside down. */
export function Wave({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className={`block h-10 w-full sm:h-14 ${flip ? "rotate-180" : ""} ${className}`} aria-hidden>
      <path d="M0 40c160-40 320-40 480-10s320 40 480 10 320-40 480-10v40H0Z" fill="currentColor" />
    </svg>
  );
}

/** Circular progress ring for the Quran recording project (real numbers only). */
export function ProgressRing({ pct, children }: { pct: number; children: React.ReactNode }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto h-48 w-48">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="90" cy="90" r={r} fill="none" stroke="rgba(246,243,234,0.15)" strokeWidth="14" />
        {pct > 0 && (
        <circle
          cx="90"
          cy="90"
          r={r}
          fill="none"
          stroke="var(--color-sun)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${(Math.max(0, Math.min(100, pct)) / 100) * c} ${c}`}
        />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}
