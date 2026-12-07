import type { MetadataRoute } from "next";
import { JUZ, SURAHS } from "@/lib/quran/model";
import { mainNav, moreNav, secondaryNav } from "@/lib/site";

const SITE = "https://benabi.my";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...mainNav, ...secondaryNav, ...moreNav].map((n) => n.href);
  const quran = ["/quran/listen", "/quran/reciter", "/quran/downloads", ...SURAHS.map((s) => `/quran/surah/${s.number}`), ...JUZ.map((j) => `/quran/juz/${j.number}`)];
  return [...new Set([...pages, "/insights", ...quran])].map((p) => ({ url: SITE + p }));
}
