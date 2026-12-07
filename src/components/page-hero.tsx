import type { DictKey } from "@/lib/i18n";
import { CardArt } from "./benabi/art";
import { T } from "./i18n";

type ArtKind = Parameters<typeof CardArt>[0]["kind"];

/** Playful page header (sun pill, bold title, lead, optional art). Four languages via DICT keys. */
export function PageHero({
  eyebrow,
  title,
  lead,
  art,
  emoji,
  center = false,
}: {
  eyebrow: DictKey;
  title: DictKey;
  lead?: DictKey;
  art?: ArtKind;
  emoji?: string;
  center?: boolean;
}) {
  return (
    <div className={`relative flex items-center gap-8 ${center ? "flex-col text-center" : "flex-col text-center md:flex-row md:text-start"}`}>
      <div className={center ? "mx-auto max-w-2xl" : "max-w-2xl flex-1"}>
        <p className="inline-flex items-center gap-2 rounded-full bg-sun px-4 py-1 text-sm font-semibold text-ink">
          {emoji && <span aria-hidden>{emoji}</span>}
          <T k={eyebrow} />
        </p>
        <h1 className="mt-5 text-4xl font-bold text-balance sm:text-5xl">
          <T k={title} />
        </h1>
        {lead && (
          <p className="mt-5 text-lg leading-relaxed text-muted">
            <T k={lead} />
          </p>
        )}
      </div>
      {art && !center && <CardArt kind={art} className="bn-float w-32 shrink-0 drop-shadow-md sm:w-40" />}
    </div>
  );
}

/** Soft colourful background used behind translated pages. */
export const heroBg = {
  background:
    "radial-gradient(circle at 88% 8%, rgba(139,108,246,0.14), transparent 45%), radial-gradient(circle at 5% 30%, rgba(255,201,60,0.22), transparent 40%)",
} as const;
