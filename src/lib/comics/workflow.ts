/**
 * Roles, production stages and approval workflows for BENABI Comic Universe.
 * Pure functions — shared by the Comic Studio UI, server code and unit tests.
 * Firestore rules enforce the same gates server-side (see firestore.rules).
 */

export const ROLES = [
  "founder", // the founder — final approval authority (characters, ages, publication)
  "superAdmin",
  "comicDirector",
  "comicWriter",
  "illustrator",
  "characterDesigner",
  "jawiEditor",
  "turathResearcher",
  "academicReviewer",
  "comicEditor",
  "publisher",
] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  founder: "Pengasas",
  superAdmin: "Super Admin",
  comicDirector: "Comic Director",
  comicWriter: "Comic Writer",
  illustrator: "Illustrator",
  characterDesigner: "Character Designer",
  jawiEditor: "Jawi Editor",
  turathResearcher: "Turath Researcher",
  academicReviewer: "Academic Reviewer",
  comicEditor: "Comic Editor",
  publisher: "Publisher",
};

export type Claims = Partial<Record<Role | "admin", boolean>>;

export const hasAny = (claims: Claims | null | undefined, roles: readonly Role[]) =>
  !!claims && (claims.founder === true || claims.superAdmin === true || roles.some((r) => claims[r] === true));

export const isComicStaff = (c: Claims | null | undefined) => hasAny(c, ROLES);
export const isFounder = (c: Claims | null | undefined) => c?.founder === true;

/* ───────── Episode production pipeline (master prompt §39) ───────── */

export const EPISODE_STAGES = [
  { id: "idea", label: "Idea", roles: ["comicDirector", "comicWriter"] },
  { id: "source_research", label: "Source Research", roles: ["turathResearcher"] },
  { id: "source_verification", label: "Source Verification", roles: ["turathResearcher", "academicReviewer"] },
  { id: "script_draft", label: "Script Draft", roles: ["comicWriter"] },
  { id: "script_review", label: "Script Review", roles: ["comicEditor", "comicDirector"] },
  { id: "character_selection", label: "Character Selection", roles: ["comicDirector"] },
  { id: "additional_character_approval", label: "Additional Character Approval", roles: ["founder"] },
  { id: "storyboard", label: "Storyboard", roles: ["comicDirector", "illustrator"] },
  { id: "illustration_generation", label: "Illustration Generation", roles: ["illustrator"] },
  { id: "visual_review", label: "Visual Review", roles: ["comicDirector", "characterDesigner"] },
  { id: "rumi_layout", label: "Rumi Layout", roles: ["comicEditor"] },
  { id: "jawi_layout", label: "Jawi Layout", roles: ["jawiEditor"] },
  { id: "jawi_review", label: "Jawi Review", roles: ["jawiEditor"] },
  { id: "scholarly_review", label: "Scholarly Review", roles: ["academicReviewer"] },
  { id: "final_editorial_review", label: "Final Editorial Review", roles: ["comicEditor"] },
  { id: "founder_approval", label: "Founder Approval", roles: ["founder"] },
  { id: "ready_to_publish", label: "Ready to Publish", roles: ["founder", "publisher"] },
  { id: "published", label: "Published", roles: ["founder", "publisher"] },
] as const satisfies readonly { id: string; label: string; roles: readonly Role[] }[];

export type EpisodeStage = (typeof EPISODE_STAGES)[number]["id"];
export const stageIndex = (s: EpisodeStage) => EPISODE_STAGES.findIndex((x) => x.id === s);

export interface EpisodeGates {
  sourcesVerified: boolean;
  unresolvedCharacterProposals: number;
  jawiApproved: boolean;
  scholarlyApproved: boolean;
  editorialApproved: boolean;
  founderApproved: boolean;
  /** Panels whose consistency status is not "approved". */
  unapprovedPanels: number;
}

export interface TransitionResult {
  ok: boolean;
  reasons: string[];
}

/**
 * Can `claims` move an episode from `from` to `to`?
 * - Forward moves go one stage at a time (no skipping reviews).
 * - Backward moves (send back for revision) are allowed to any earlier stage by editors/director.
 * - Hard gates protect religious accuracy, Jawi and founder approval.
 */
export function canTransition(
  from: EpisodeStage,
  to: EpisodeStage,
  claims: Claims,
  gates: EpisodeGates,
): TransitionResult {
  const reasons: string[] = [];
  const fi = stageIndex(from);
  const ti = stageIndex(to);
  if (fi < 0 || ti < 0) return { ok: false, reasons: ["Peringkat tidak sah."] };
  if (fi === ti) return { ok: false, reasons: ["Episod sudah berada di peringkat ini."] };

  if (ti < fi) {
    if (!hasAny(claims, ["comicDirector", "comicEditor"])) reasons.push("Hanya Comic Director/Editor boleh menghantar balik untuk semakan semula.");
    return { ok: reasons.length === 0, reasons };
  }

  if (ti !== fi + 1) reasons.push("Peringkat tidak boleh dilangkau — setiap semakan mesti dilalui.");

  const target = EPISODE_STAGES[ti];
  if (!hasAny(claims, target.roles)) reasons.push(`Peranan anda tidak dibenarkan memindahkan episod ke "${target.label}".`);

  const past = (id: EpisodeStage) => ti > stageIndex(id);
  if (past("source_verification") && !gates.sourcesVerified) reasons.push("Sumber belum disahkan — Memerlukan Semakan Ilmiah.");
  if (past("additional_character_approval") && gates.unresolvedCharacterProposals > 0)
    reasons.push(`${gates.unresolvedCharacterProposals} cadangan watak tambahan belum diputuskan pengasas.`);
  if (past("visual_review") && gates.unapprovedPanels > 0) reasons.push(`${gates.unapprovedPanels} panel belum lulus semakan visual.`);
  if (past("jawi_review") && !gates.jawiApproved) reasons.push("Edisi Jawi belum lulus semakan Jawi.");
  if (past("scholarly_review") && !gates.scholarlyApproved) reasons.push("Belum lulus semakan ilmiah.");
  if (past("final_editorial_review") && !gates.editorialApproved) reasons.push("Belum lulus semakan editorial akhir.");
  if (past("founder_approval") && !gates.founderApproved) reasons.push("Belum diluluskan oleh pengasas.");

  return { ok: reasons.length === 0, reasons };
}

/* ───────── Additional character proposals (§15) ───────── */

export const PROPOSAL_STATUSES = ["proposed", "founder_review", "character_design", "founder_approved", "in_library", "rejected", "replaced"] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

export const PROPOSAL_LABELS: Record<ProposalStatus, string> = {
  proposed: "Dicadangkan",
  founder_review: "Semakan Pengasas",
  character_design: "Reka Bentuk Watak",
  founder_approved: "Diluluskan Pengasas",
  in_library: "Dalam Perpustakaan Watak",
  rejected: "Ditolak",
  replaced: "Diganti dengan watak sedia ada",
};

const PROPOSAL_FLOW: Record<ProposalStatus, { to: ProposalStatus; founderOnly: boolean }[]> = {
  proposed: [{ to: "founder_review", founderOnly: false }],
  founder_review: [
    { to: "character_design", founderOnly: true }, // "Approve" concept
    { to: "proposed", founderOnly: true }, // "Edit" — send back
    { to: "rejected", founderOnly: true },
    { to: "replaced", founderOnly: true },
  ],
  character_design: [{ to: "founder_approved", founderOnly: true }, { to: "founder_review", founderOnly: false }],
  founder_approved: [{ to: "in_library", founderOnly: false }],
  in_library: [],
  rejected: [],
  replaced: [],
};

export function nextProposalStatuses(from: ProposalStatus, claims: Claims): ProposalStatus[] {
  const staff = hasAny(claims, ["comicDirector", "comicWriter", "characterDesigner"]);
  return PROPOSAL_FLOW[from].filter((t) => (t.founderOnly ? isFounder(claims) : staff || isFounder(claims))).map((t) => t.to);
}

/* ───────── Turath adaptation workflow (§19) — 24 steps ───────── */

export const TURATH_STEPS = [
  "Upload kitab turath",
  "Extract source text",
  "Identify chapter",
  "Select source passage",
  "Verify original text",
  "Produce translation draft",
  "Review translation",
  "Identify educational themes",
  "Identify character development values",
  "Identify contemporary applications",
  "Propose storyline",
  "Select family characters",
  "Request additional character approval",
  "Generate script",
  "Conduct scholarly review",
  "Generate storyboard",
  "Generate illustrations",
  "Prepare Rumi dialogue",
  "Prepare Jawi dialogue",
  "Conduct Jawi review",
  "Conduct visual continuity review",
  "Final editorial review",
  "Founder approval",
  "Publication",
] as const;

export const STEP_STATUSES = ["not_started", "in_progress", "needs_revision", "done"] as const;
export type StepStatus = (typeof STEP_STATUSES)[number];

/** Steps that require a specific reviewer role to be marked done. */
export const TURATH_STEP_ROLES: Partial<Record<number, Role[]>> = {
  4: ["turathResearcher", "academicReviewer"], // Verify original text
  6: ["academicReviewer"], // Review translation
  12: ["founder"], // Additional character approval
  14: ["academicReviewer"], // Scholarly review
  19: ["jawiEditor"], // Jawi review
  20: ["comicDirector", "characterDesigner"], // Visual continuity
  21: ["comicEditor"], // Final editorial
  22: ["founder"], // Founder approval
  23: ["founder", "publisher"], // Publication
};

export function canCompleteTurathStep(index: number, steps: StepStatus[], claims: Claims): TransitionResult {
  const reasons: string[] = [];
  const firstOpen = steps.findIndex((s) => s !== "done");
  if (firstOpen !== -1 && index > firstOpen) reasons.push(`Lengkapkan langkah ${firstOpen + 1} ("${TURATH_STEPS[firstOpen]}") dahulu.`);
  const roles = TURATH_STEP_ROLES[index];
  if (roles && !hasAny(claims, roles)) reasons.push("Langkah ini memerlukan penyemak dengan peranan yang ditetapkan.");
  if (!roles && !isComicStaff(claims)) reasons.push("Anda bukan ahli pasukan produksi.");
  return { ok: reasons.length === 0, reasons };
}
