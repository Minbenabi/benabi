import { founder as seedFounder } from "@/lib/site";
import type { FounderProfile, ResearchItem } from "./model";

/** Verified founder facts from src/lib/site.ts, shaped as CMS records (fallback + "import" in the CMS). */
export function seedProfile(): FounderProfile {
  return {
    name: seedFounder.name,
    positioning: seedFounder.positioning,
    focusMs: seedFounder.focusMs,
    bioMs: "",
    bioEn: "",
    photoUrl: seedFounder.photoUrl,
    cvUrl: seedFounder.cvUrl,
    professional: [...seedFounder.professional],
    teaching: [],
    leadership: [],
    academic: seedFounder.academic.map((a) => ({
      title: a.title,
      inst: a.inst,
      status: "status" in a ? a.status : undefined,
      note: "note" in a ? a.note : undefined,
    })),
    awards: seedFounder.awards.map((title) => ({ title })),
    links: { ...seedFounder.links },
  };
}

/** Research seeded from the founder's verified record (shown until the CMS has entries). */
export function seedResearch(): (ResearchItem & { id: string })[] {
  const { master, phd } = seedFounder.research;
  const base = { authors: [seedFounder.name], abstract: "", keywords: [], year: "", venue: "", doi: "", url: "", collaborators: [], visibility: "public" as const };
  return [
    { id: "seed-phd", ...base, title: phd.title, status: "proposed", category: "Tesis & Disertasi", venue: "Doctor of Philosophy, Universiti Teknologi Malaysia", order: 0 },
    { id: "seed-master", ...base, title: master.title, status: "completed", category: "Tesis & Disertasi", venue: "Master of Education, Universiti Teknologi Malaysia", order: 1 },
  ].map((r) => ({ ...r, status: r.status as ResearchItem["status"] }));
}

