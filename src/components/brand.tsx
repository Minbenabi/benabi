/** Subtle 8-point Islamic geometric star tile, used at very low opacity. */
export function GeometricPattern({ className = "", id = "geo" }: { className?: string; id?: string }) {
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <pattern id={id} width="72" height="72" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.6">
            <rect x="18" y="18" width="36" height="36" />
            <rect x="18" y="18" width="36" height="36" transform="rotate(45 36 36)" />
            <circle cx="36" cy="36" r="8" />
            <path d="M0 36h18M54 36h18M36 0v18M36 54v18" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** BENABI wordmark with an 8-point star seal. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-8 w-8 text-gold-deep dark:text-gold" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="9" y="9" width="22" height="22" />
          <rect x="9" y="9" width="22" height="22" transform="rotate(45 20 20)" />
        </g>
        <text x="20" y="25" textAnchor="middle" fontSize="13" fontFamily="var(--font-display)" fill="currentColor" fontWeight="600">
          B
        </text>
      </svg>
      <span className="font-serif text-xl font-semibold tracking-[0.18em]">BENABI</span>
    </span>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  center = false,
}: {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 font-serif text-3xl leading-tight font-medium text-balance sm:text-4xl md:text-[2.75rem]">
        {title}
      </h2>
      {lead && <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{lead}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-gold/50 px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-wider text-gold-deep uppercase dark:text-gold">
      {status}
    </span>
  );
}
