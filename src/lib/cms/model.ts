/**
 * CMS data model for BENABI.my Phase 2 (profile, research hub, articles, inquiries).
 * Pure module — shared by the Admin CMS (client), server data layer and tests.
 *
 * Integrity: nothing here invents content. Empty fields are hidden on public pages.
 */
import { z } from "zod";

/* ───────── Founder profile: Firestore profile/founder ───────── */

export type AcademicItem = { title: string; inst: string; year?: string; status?: string; note?: string };
export type AwardItem = { title: string; by?: string; year?: string };
export type ExperienceItem = { role: string; org?: string; period?: string; note?: string };

export type FounderProfile = {
  name: string;
  positioning: string; // EN one-liner
  focusMs: string;
  bioMs: string;
  bioEn: string;
  photoUrl: string | null; // public download URL of a REAL photo (Storage public/founder/)
  cvUrl: string | null; // documents/public/*.pdf
  professional: string[];
  teaching: ExperienceItem[];
  leadership: ExperienceItem[];
  academic: AcademicItem[];
  awards: AwardItem[];
  links: { email: string; linkedin: string; orcid: string; researchgate: string; scholar: string };
};

/** Only http(s) URLs (or mailto for email) are rendered as links. */
export const isSafeUrl = (u: string) => /^https:\/\/[^\s]+$/i.test(u.trim());
export const isEmail = (u: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.trim());

/* ───────── Research hub: Firestore research/{id} ───────── */

export const RESEARCH_STATUSES = ["proposed", "ongoing", "completed", "submitted", "accepted", "published"] as const;
export type ResearchStatus = (typeof RESEARCH_STATUSES)[number];
export const RESEARCH_STATUS_LABELS: Record<ResearchStatus, string> = {
  proposed: "Cadangan",
  ongoing: "Sedang dijalankan",
  completed: "Selesai (belum diterbitkan)",
  submitted: "Dihantar",
  accepted: "Diterima",
  published: "Diterbitkan",
};

export const RESEARCH_CATEGORIES = [
  "Tesis & Disertasi",
  "Artikel Jurnal",
  "Prosiding Persidangan",
  "Bab Buku",
  "Projek Penyelidikan",
  "Geran",
  "Kertas Kerja",
] as const;

export type ResearchItem = {
  title: string;
  authors: string[];
  abstract: string;
  keywords: string[];
  year: string;
  status: ResearchStatus;
  category: string;
  /** Venue (journal / conference / university). Only fill from the actual record. */
  venue: string;
  /** Only a real DOI, e.g. 10.1234/abcd — never invented. Validated by DOI_RE. */
  doi: string;
  url: string;
  collaborators: string[];
  visibility: "public" | "private";
  order: number;
};

export const DOI_RE = /^10\.\d{4,9}\/\S+$/;

/** Status rules: a DOI only makes sense once accepted/published. */
export function researchIssues(r: Pick<ResearchItem, "title" | "status" | "doi" | "url" | "year">): string[] {
  const out: string[] = [];
  if (!r.title.trim()) out.push("Tajuk diperlukan.");
  if (r.doi && !DOI_RE.test(r.doi.trim())) out.push("Format DOI tidak sah (contoh: 10.1234/abcd).");
  if (r.doi && !["accepted", "published"].includes(r.status)) out.push("DOI hanya untuk kerja yang diterima atau diterbitkan.");
  if (r.url && !isSafeUrl(r.url)) out.push("Pautan mesti bermula dengan https://");
  if (r.year && !/^\d{4}$/.test(r.year)) out.push("Tahun mesti 4 digit.");
  return out;
}

/* ───────── Articles / insights: Firestore articles/{id} ───────── */

export type ArticleStatus = "draft" | "published";
export type Article = {
  title: string;
  slug: string;
  excerpt: string;
  /** Plain text. Blank line = new paragraph, "## " = subheading, "> " = quotation. */
  body: string;
  tags: string[];
  lang: "ms" | "en";
  status: ArticleStatus;
  publishedAt: string | null; // ISO
};

export function slugify(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export type Block = { kind: "p" | "h2" | "quote"; text: string };
/** Minimal, safe article format — rendered as React text nodes (no HTML injection). */
export function parseBody(body: string): Block[] {
  return body
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) =>
      b.startsWith("## ")
        ? { kind: "h2", text: b.slice(3).trim() }
        : b.startsWith("> ")
          ? { kind: "quote", text: b.replace(/^> ?/gm, "").trim() }
          : { kind: "p", text: b },
    );
}

export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));

/* ───────── Collaboration inquiries: Firestore inquiries/{id} (server-written) ───────── */

export const INQUIRY_TYPES = {
  academic: "Pelantikan / jemputan akademik",
  research: "Kolaborasi penyelidikan",
  grant: "Geran & pembiayaan penyelidikan",
  consultancy: "Perundingan pendidikan & teknologi",
  speaking: "Ceramah, seminar & bengkel",
  publishing: "Penerbitan & penulisan bersama",
  sponsorship: "Penajaan & CSR",
  other: "Lain-lain",
} as const;
export type InquiryType = keyof typeof INQUIRY_TYPES;

export const INQUIRY_STATUSES = ["new", "in_progress", "closed"] as const;
export const INQUIRY_STATUS_LABELS = { new: "Baharu", in_progress: "Dalam tindakan", closed: "Selesai" } as const;

export const InquirySchema = z.object({
  type: z.enum(Object.keys(INQUIRY_TYPES) as [InquiryType, ...InquiryType[]]),
  name: z.string().trim().min(2).max(120),
  organisation: z.string().trim().max(160).optional().default(""),
  position: z.string().trim().max(120).optional().default(""),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s()-]*$/, "Nombor telefon tidak sah")
    .optional()
    .default(""),
  subject: z.string().trim().min(4).max(160),
  message: z.string().trim().min(20).max(5000),
  consent: z.literal(true),
  website: z.string().max(0).optional().or(z.null()), // honeypot
});
export type InquiryInput = z.infer<typeof InquirySchema>;

/**
 * APA 7–style reference built ONLY from fields in the record (nothing inferred).
 * Unpublished work is labelled by its status instead of a fake venue/year.
 */
export function apaCitation(r: Pick<ResearchItem, "authors" | "year" | "title" | "venue" | "doi" | "url" | "status">): string {
  const authors =
    r.authors.length <= 1
      ? r.authors[0] ?? ""
      : r.authors.length === 2
        ? `${r.authors[0]}, & ${r.authors[1]}`
        : `${r.authors.slice(0, -1).join(", ")}, & ${r.authors[r.authors.length - 1]}`;
  const unpublished = !["accepted", "published"].includes(r.status);
  const date = r.status === "accepted" ? "in press" : r.year || "n.d.";
  const title = r.title.trim().replace(/\.$/, "");
  const status = unpublished ? ` [${({ proposed: "Proposed research", ongoing: "Research in progress", completed: "Completed, unpublished", submitted: "Manuscript submitted for publication" } as Record<string, string>)[r.status]}]` : "";
  const venue = r.venue.trim() ? ` ${r.venue.trim().replace(/\.$/, "")}.` : "";
  const link = r.doi ? ` https://doi.org/${r.doi.trim()}` : r.url ? ` ${r.url.trim()}` : "";
  return `${authors}${authors ? " " : ""}(${date}). ${title}${status}.${venue}${link}`.trim();
}
