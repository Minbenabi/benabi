import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import type { Article, FounderProfile, ResearchItem } from "./model";
import { seedProfile, seedResearch } from "./seed";

/**
 * Server data layer for public CMS content.
 *
 * - Reads Firestore via the Admin SDK and returns ONLY public records
 *   (visibility == public / status == published), mirroring firestore.rules.
 * - Cached with `use cache` + tags; the Admin CMS calls `refreshPublic()` after
 *   each save, which expires the matching tag.
 * - If Firebase isn't configured or unreachable, falls back to the verified
 *   seed in src/lib/site.ts (and caches that briefly so it self-heals).
 */

export const TAGS = { profile: "cms:profile", research: "cms:research", articles: "cms:articles" } as const;

/** Converts Firestore Timestamps etc. into plain JSON so cached values serialize. */
function plain<T>(v: unknown): T {
  return JSON.parse(
    JSON.stringify(v, (_k, x) => (x && typeof x === "object" && typeof x.toDate === "function" ? x.toDate().toISOString() : x)),
  ) as T;
}

async function withTimeout<T>(p: Promise<T>, ms = 5000): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([p, new Promise<T>((_, rej) => (t = setTimeout(() => rej(new Error("Firestore timeout")), ms)))]);
  } finally {
    clearTimeout(t);
  }
}

export type ProfileResult = { profile: FounderProfile; source: "cms" | "seed" };

export async function getProfile(): Promise<ProfileResult> {
  "use cache";
  cacheTag(TAGS.profile);
  if (!isAdminConfigured()) {
    cacheLife("hours");
    return { profile: seedProfile(), source: "seed" };
  }
  try {
    const snap = await withTimeout(adminDb().doc("profile/founder").get());
    if (!snap.exists) {
      cacheLife("hours");
      return { profile: seedProfile(), source: "seed" };
    }
    cacheLife("max");
    // Merge over the seed so missing fields never crash a page.
    return { profile: { ...seedProfile(), ...plain<Partial<FounderProfile>>(snap.data()) }, source: "cms" };
  } catch (e) {
    console.error("[cms] getProfile:", (e as Error).message);
    cacheLife("minutes");
    return { profile: seedProfile(), source: "seed" };
  }
}

export async function listResearch(): Promise<{ items: (ResearchItem & { id: string })[]; source: "cms" | "seed" }> {
  "use cache";
  cacheTag(TAGS.research);
  if (!isAdminConfigured()) {
    cacheLife("hours");
    return { items: seedResearch(), source: "seed" };
  }
  try {
    const snap = await withTimeout(adminDb().collection("research").where("visibility", "==", "public").get());
    if (snap.empty) {
      cacheLife("hours");
      return { items: seedResearch(), source: "seed" };
    }
    cacheLife("max");
    const items = snap.docs
      .map((d) => ({ id: d.id, ...plain<ResearchItem>(d.data()) }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || (b.year || "").localeCompare(a.year || ""));
    return { items, source: "cms" };
  } catch (e) {
    console.error("[cms] listResearch:", (e as Error).message);
    cacheLife("minutes");
    return { items: seedResearch(), source: "seed" };
  }
}

export type ArticleRow = Article & { id: string };

export async function listArticles(): Promise<ArticleRow[]> {
  "use cache";
  cacheTag(TAGS.articles);
  if (!isAdminConfigured()) {
    cacheLife("hours");
    return [];
  }
  try {
    const snap = await withTimeout(adminDb().collection("articles").where("status", "==", "published").get());
    cacheLife("max");
    return snap.docs
      .map((d) => ({ id: d.id, ...plain<Article>(d.data()) }))
      .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  } catch (e) {
    console.error("[cms] listArticles:", (e as Error).message);
    cacheLife("minutes");
    return [];
  }
}

export async function getArticle(slug: string): Promise<ArticleRow | null> {
  "use cache";
  cacheTag(TAGS.articles, `${TAGS.articles}:${slug}`);
  // No explicit cacheLife: inherits listArticles' lifetime, so a fallback after an
  // outage stays short-lived instead of being pinned for the max duration.
  const all = await listArticles();
  return all.find((a) => a.slug === slug) ?? null;
}
