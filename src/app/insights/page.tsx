import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/i18n";
import { Mascot } from "@/components/benabi/mascot";
import { PageHero, heroBg } from "@/components/page-hero";
import { listArticles } from "@/lib/cms/data";
import { readingMinutes } from "@/lib/cms/model";

export const metadata: Metadata = {
  title: "Artikel & Wacana",
  description: "Penulisan tentang tarbiah remaja, etika AI dan kesejahteraan digital berteraskan al-Quran dan al-Sunnah.",
};

export default async function Page() {
  const articles = await listArticles();
  return (
    <section data-i18n style={heroBg}>
      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 md:py-20">
        <PageHero eyebrow="insights.eyebrow" emoji="✍️" title="insights.title" lead="insights.lead" />
        {articles.length === 0 ? (
          <div className="mt-12 flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-coral/50 bg-surface p-10 text-center">
            <Mascot className="w-40" />
            <p className="max-w-md text-lg text-muted"><T k="insights.empty" /></p>
          </div>
        ) : (
          <ul className="mt-12 grid gap-5">
            {articles.map((a) => (
              <li key={a.id} className="bn-card rounded-3xl border-2 border-line bg-surface p-7">
                <p className="text-sm text-muted">
                  {a.publishedAt && (
                    <time dateTime={a.publishedAt} dir="ltr">{a.publishedAt.slice(0, 10)}</time>
                  )}
                  {" · "}<bdi>{readingMinutes(a.body)}</bdi> <T k="insights.minRead" />{a.lang === "en" ? " · English" : ""}
                </p>
                <h2 className="mt-2 text-2xl leading-snug font-bold sm:text-3xl">
                  <Link href={`/insights/${a.slug}`} lang={a.lang === "en" ? "en" : "ms"} className="hover:text-grape">{a.title}</Link>
                </h2>
                {a.excerpt && <p className="mt-3 max-w-3xl text-muted" lang={a.lang === "en" ? "en" : "ms"}>{a.excerpt}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
