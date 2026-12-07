import { DICT, type DictKey } from "./dict";
import { JAWI } from "./jawi";

/**
 * Four display languages. Jawi is the default (founder's instruction, 2026-12-07).
 *
 * How it works (static-friendly, no flash, no hydration mismatch):
 * - Every translated string is rendered once per language by <T>, each in a span with
 *   class `l-{lang}`; CSS hides all but `html[data-lang]` (globals.css).
 * - A tiny inline script sets `data-lang`, `lang` and `dir` on <html> from localStorage
 *   before first paint. The server always renders the Jawi default.
 */
export const LANGS = ["jv", "ms", "ar", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "jv";
export const LANG_STORAGE_KEY = "benabi-lang";

export const LANG_META: Record<Lang, { label: string; html: string; dir: "rtl" | "ltr" }> = {
  jv: { label: "جاوي", html: "ms-Arab", dir: "rtl" },
  ms: { label: "Rumi", html: "ms", dir: "ltr" },
  ar: { label: "العربية", html: "ar", dir: "rtl" },
  en: { label: "English", html: "en", dir: "ltr" },
};

export const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);

export function t(key: DictKey, lang: Lang): string {
  if (lang === "jv") return JAWI[key];
  return DICT[key][lang];
}

/** Runs before paint; keep it tiny and dependency-free. */
export const langInitScript = `(function(){try{var l=localStorage.getItem(${JSON.stringify(LANG_STORAGE_KEY)});var m=${JSON.stringify(
  Object.fromEntries(LANGS.map((l) => [l, [LANG_META[l].html, LANG_META[l].dir]])),
)};if(l&&m[l]){var h=document.documentElement;h.setAttribute('data-lang',l);h.lang=m[l][0];h.dir=m[l][1]}}catch(e){}})()`;

export type { DictKey };
