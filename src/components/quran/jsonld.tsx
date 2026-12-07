import type { Track } from "@/lib/quran/model";
import { RECITER_NAME } from "@/lib/quran/model";

const SITE = "https://benabi.my";
const iso = (sec: number) => `PT${Math.floor(sec / 60)}M${Math.round(sec % 60)}S`;

/** Structured data — only for recordings that actually exist. No awards/certification claims. */
export function QuranJsonLd({ tracks, crumbs }: { tracks: Track[]; crumbs: { name: string; href: string }[] }) {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: SITE + c.href })),
    },
    ...tracks.map((t) => ({
      "@context": "https://schema.org",
      "@type": "AudioObject",
      name: t.title,
      contentUrl: t.src,
      duration: iso(t.durationSec),
      inLanguage: "ar",
      url: SITE + t.href,
      isAccessibleForFree: true,
      author: { "@type": "Person", name: RECITER_NAME, url: `${SITE}/quran/reciter` },
    })),
  ];
  return (
    <script
      type="application/ld+json"
      // JSON.stringify escapes quotes; "<" is escaped to keep the script block inert.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
