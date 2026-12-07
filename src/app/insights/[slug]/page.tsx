import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getProfile, listArticles } from "@/lib/cms/data";
import { parseBody, readingMinutes } from "@/lib/cms/model";

// Cache Components requires at least one param; "__none__" renders notFound().
// Slugs published after the build render on first request and are then cached.
export async function generateStaticParams() {
  const all = await listArticles();
  return all.length ? all.map((a) => ({ slug: a.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return { title: "Artikel tidak ditemui" };
  return {
    title: a.title,
    description: a.excerpt || undefined,
    openGraph: { type: "article", title: a.title, description: a.excerpt || undefined, publishedTime: a.publishedAt ?? undefined },
  };
}

export default async function Page({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const [a, { profile }] = await Promise.all([getArticle(slug), getProfile()]);
  if (!a) notFound();
  return (
    <article lang={a.lang} className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
      <Link href="/insights" className="text-sm text-muted hover:text-fg">← Artikel & Wacana</Link>
      <h1 className="mt-6 font-serif text-4xl leading-tight font-medium text-balance sm:text-5xl">{a.title}</h1>
      <p className="mt-5 text-sm text-muted">
        {profile.name}
        {a.publishedAt && <> · <time dateTime={a.publishedAt}>{new Date(a.publishedAt).toLocaleDateString("ms-MY", { day: "numeric", month: "long", year: "numeric" })}</time></>}
        {" · "}{readingMinutes(a.body)} min bacaan
      </p>
      <div className="rule-gold mt-8 max-w-24" />
      <div className="mt-8 text-lg leading-relaxed">
        {parseBody(a.body).map((b, i) =>
          b.kind === "h2" ? (
            <h2 key={i} className="mt-12 font-serif text-3xl">{b.text}</h2>
          ) : b.kind === "quote" ? (
            <blockquote key={i} className="mt-6 border-l-2 border-gold pl-5 text-muted italic">{b.text}</blockquote>
          ) : (
            <p key={i} className="mt-5 whitespace-pre-line">{b.text}</p>
          ),
        )}
      </div>
      {a.tags.length > 0 && (
        <ul className="mt-12 flex flex-wrap gap-2 border-t border-line pt-6">
          {a.tags.map((t) => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t}</li>)}
        </ul>
      )}
    </article>
  );
}
