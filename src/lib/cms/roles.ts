/**
 * Site (non-comic) roles — Firebase Auth custom claims, set server-side only
 * (`npm run role`). Must match the helpers at the top of firestore.rules.
 * The founder and superAdmin hold every site permission.
 */
export const SITE_ROLES = ["admin", "editor", "jawiReviewer", "scholarReviewer", "quranEditor", "tajwidReviewer"] as const;
export type SiteRole = (typeof SITE_ROLES)[number];

export const SITE_ROLE_LABELS: Record<SiteRole, string> = {
  admin: "Admin",
  editor: "Editor",
  jawiReviewer: "Penyemak Jawi",
  scholarReviewer: "Penyemak Ilmiah",
  quranEditor: "Editor Audio Al-Quran",
  tajwidReviewer: "Penyemak Tajwid",
};

export type SiteClaims = Partial<Record<SiteRole | "founder" | "superAdmin", boolean>>;

const top = (c?: SiteClaims | null) => c?.founder === true || c?.superAdmin === true;
/** Profile, inquiries, users — the founder's own data. */
export const isSiteAdmin = (c?: SiteClaims | null) => top(c) || c?.admin === true;
/** Research hub and articles. */
export const isSiteEditor = (c?: SiteClaims | null) => isSiteAdmin(c) || c?.editor === true;
