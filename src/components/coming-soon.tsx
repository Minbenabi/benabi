import Link from "next/link";
import { CardArt } from "./benabi/art";
import { Mascot } from "./benabi/mascot";
import { T } from "./i18n";

/** Pages that still show the "coming soon" shell (see docs/ROADMAP.md). Text lives in DICT under `soon.<id>.*`. */
export type SoonId =
  | "publishing"
  | "academy"
  | "jawi"
  | "innovations"
  | "resources"
  | "speaking"
  | "library"
  | "publications"
  | "search"
  | "checkout"
  | "cart";

type ArtKind = Parameters<typeof CardArt>[0]["kind"];

/** Striped "under construction" sign: hand-coded SVG. */
function SignArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 90" className={className} aria-hidden>
      <defs>
        <pattern id="soon-stripes" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="9" height="18" fill="var(--color-sun)" />
          <rect x="9" width="9" height="18" fill="#10241c" />
        </pattern>
      </defs>
      <rect x="30" y="50" width="8" height="38" rx="3" fill="#8a5a2b" />
      <rect x="122" y="50" width="8" height="38" rx="3" fill="#8a5a2b" />
      <rect x="8" y="8" width="144" height="48" rx="12" fill="url(#soon-stripes)" stroke="#10241c" strokeWidth="4" />
      <rect x="26" y="18" width="108" height="28" rx="8" fill="#fff" />
      <path d="M48 32h64" stroke="var(--color-coral)" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/** Playful placeholder for modules scheduled in later build phases. Four languages, Jawi default. */
export function ComingSoon({ id, phase, art }: { id: SoonId; phase: number; art?: ArtKind }) {
  return (
    <section
      data-i18n
      className="relative overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 85% 15%, rgba(139,108,246,0.16), transparent 55%), radial-gradient(circle at 10% 90%, rgba(255,201,60,0.28), transparent 50%)",
      }}
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-24">
        <div className="text-center md:text-start">
          <p className="inline-block rounded-full bg-sun px-4 py-1 text-sm font-semibold text-ink">
            <T k={`soon.${id}.eyebrow`} />
          </p>
          <h1 className="mt-5 text-4xl font-bold text-balance sm:text-5xl">
            <T k={`soon.${id}.title`} />
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            <T k={`soon.${id}.body`} />
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-dashed border-coral/60 bg-surface px-4 py-1.5 text-sm font-semibold">
              <span aria-hidden>🚧</span>
              <T k="soon.badge" />
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-grape/15 px-4 py-1.5 text-sm font-semibold text-grape">
              <T k="soon.phase" /> <bdi>{phase}</bdi>
            </span>
          </div>

          <p className="mt-6 text-muted">
            <T k="soon.note" />
          </p>

          <div className="mt-8">
            <Link href="/" className="btn-ghost">
              <span aria-hidden className="rtl:rotate-180 inline-block">←</span> <T k="soon.back" />
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm">
          {art && <CardArt kind={art} className="bn-float absolute -top-4 end-0 z-10 w-28 drop-shadow-md sm:w-32" />}
          <Mascot className="mx-auto w-56 sm:w-64" />
          <SignArt className="mx-auto -mt-6 w-48 sm:w-56" />
        </div>
      </div>
    </section>
  );
}
