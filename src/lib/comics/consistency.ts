/**
 * Character Consistency Engine (master prompt §27) + wardrobe continuity (§14)
 * + illustration prompt builder (§29) + dialogue layer model (§30).
 *
 * The engine checks *metadata* (who is in a panel, assigned outfit, dialogue,
 * approvals). Visual likeness of generated images still requires human review —
 * this engine never claims 100% visual consistency.
 */
import { BABA_IDENTITY, STYLE_SUFFIX, coreById, type CharacterId } from "./canon";

export const PANEL_STATUSES = [
  "pending_generation",
  "generated",
  "needs_revision",
  "age_inconsistency",
  "character_inconsistency",
  "outfit_inconsistency",
  "approved",
] as const;
export type PanelStatus = (typeof PANEL_STATUSES)[number];

export interface BabaOutfit {
  outfitId: string;
  headwear: string; // must be "black_songkok"
  garment: string; // must be "premium_malaysian_batik"
  cut: string; // "long_sleeve" default
  batikDesignId: string;
  motif: string;
  primaryColour: string;
  secondaryColour?: string;
  accent?: string;
  fabricTexture?: string;
  approvalStatus: "draft" | "approved" | "rejected";
}

export interface CharacterRecord {
  characterId: string;
  name: string;
  canonicalAge: number;
  isCore: boolean;
  approvalStatus: "pending" | "approved" | "rejected";
  dialogueBand?: "adult" | "child_9" | "child_7" | "preschool";
  masterPrompt?: string;
  negativePrompt?: string;
  referenceIds?: string[];
}

export interface DialogueLine {
  lineId: string;
  speakerId: string | null; // null → narration
  kind: "dialogue" | "thought" | "narration" | "sfx";
  /** Content type guards against presenting fiction as scripture or scholarly quotation. */
  contentType: "fiction" | "quran" | "hadith" | "turath_quote" | "translation" | "editorial";
  sourceRefId?: string;
  rumi: string;
  jawi?: string;
  jawiStatus: "missing" | "draft_ai" | "draft" | "reviewed" | "approved";
  arabic?: string;
}

export interface PanelRecord {
  panelId: string;
  sceneId: string;
  characters: string[];
  babaOutfitId?: string;
  location?: string;
  camera?: string;
  expression?: Record<string, string>;
  posture?: Record<string, string>;
  lighting?: string;
  timeOfDay?: string;
  composition?: string;
  aspectRatio?: string;
  dialogue: DialogueLine[];
  status: PanelStatus;
}

export type IssueCode =
  | "UNAPPROVED_CHARACTER"
  | "UNKNOWN_CHARACTER"
  | "BABA_NO_OUTFIT"
  | "BABA_OUTFIT_UNAPPROVED"
  | "BABA_WRONG_HEADWEAR"
  | "BABA_WRONG_GARMENT"
  | "BATIK_SCENE_INCONSISTENT"
  | "MISSING_JAWI"
  | "JAWI_NOT_REVIEWED"
  | "UNSOURCED_RELIGIOUS_TEXT"
  | "AGE_INAPPROPRIATE_DIALOGUE"
  | "CANONICAL_AGE_MISMATCH";

export interface Issue {
  code: IssueCode;
  severity: "error" | "warning";
  message: string;
  panelId?: string;
  lineId?: string;
}

/** Validates an outfit for Baba against the signature identity rules. */
export function validateBabaOutfit(o: Pick<BabaOutfit, "headwear" | "garment"> & { description?: string }): Issue[] {
  const issues: Issue[] = [];
  if (o.headwear !== BABA_IDENTITY.headwear)
    issues.push({ code: "BABA_WRONG_HEADWEAR", severity: "error", message: "Baba mesti memakai songkok hitam." });
  if (o.garment !== BABA_IDENTITY.garment)
    issues.push({ code: "BABA_WRONG_GARMENT", severity: "error", message: "Baba mesti memakai baju batik Malaysia premium." });
  const text = (o.description ?? "").toLowerCase();
  for (const bad of [...BABA_IDENTITY.prohibitedHeadwear, ...BABA_IDENTITY.prohibitedOutfits]) {
    if (new RegExp(`\\b${bad.replace(/[-]/g, "[- ]?")}\\b`).test(text))
      issues.push({ code: "BABA_WRONG_GARMENT", severity: "error", message: `Penerangan mengandungi item terlarang untuk Baba: "${bad}".` });
  }
  return issues;
}

const WORD_LIMIT: Record<NonNullable<CharacterRecord["dialogueBand"]>, number> = {
  preschool: 12,
  child_7: 22,
  child_9: 35,
  adult: 80,
};
const ADVANCED_TERMS = /\b(epistemologi|metodologi|paradigma|hipotesis|signifikan|konseptual|algoritma|ontologi|maqasid|usul fiqh)\b/i;

/** Heuristic only — flags for human review, does not rewrite dialogue. */
export function checkDialogueAge(line: DialogueLine, speaker: CharacterRecord | undefined): Issue[] {
  if (!speaker || line.kind === "narration" || line.kind === "sfx") return [];
  const band = speaker.dialogueBand ?? coreById(speaker.characterId)?.dialogueBand ?? "adult";
  const words = line.rumi.trim().split(/\s+/).filter(Boolean).length;
  const issues: Issue[] = [];
  if (words > WORD_LIMIT[band])
    issues.push({
      code: "AGE_INAPPROPRIATE_DIALOGUE",
      severity: "warning",
      lineId: line.lineId,
      message: `Dialog ${speaker.name} (${speaker.canonicalAge} tahun) terlalu panjang (${words} patah perkataan; had ${WORD_LIMIT[band]}).`,
    });
  if (band !== "adult" && ADVANCED_TERMS.test(line.rumi))
    issues.push({
      code: "AGE_INAPPROPRIATE_DIALOGUE",
      severity: "warning",
      lineId: line.lineId,
      message: `Dialog ${speaker.name} menggunakan istilah akademik yang tidak sesuai dengan umur ${speaker.canonicalAge} tahun.`,
    });
  return issues;
}

export function checkPanel(
  panel: PanelRecord,
  characters: Map<string, CharacterRecord>,
  outfits: Map<string, BabaOutfit>,
): Issue[] {
  const issues: Issue[] = [];
  const pid = panel.panelId;

  for (const id of panel.characters) {
    const c = characters.get(id);
    if (!c) {
      issues.push({ code: "UNKNOWN_CHARACTER", severity: "error", panelId: pid, message: `Watak "${id}" tiada dalam Character Bible.` });
      continue;
    }
    if (!c.isCore && c.approvalStatus !== "approved")
      issues.push({ code: "UNAPPROVED_CHARACTER", severity: "error", panelId: pid, message: `Watak tambahan "${c.name}" belum diluluskan pengasas.` });
    const canon = coreById(id);
    if (canon && c.canonicalAge !== canon.canonicalAge)
      issues.push({
        code: "CANONICAL_AGE_MISMATCH",
        severity: "error",
        panelId: pid,
        message: `Umur ${c.name} (${c.canonicalAge}) berbeza daripada umur kanon ${canon.canonicalAge}. Perubahan memerlukan kelulusan pengasas.`,
      });
  }

  if (panel.characters.includes("baba")) {
    const o = panel.babaOutfitId ? outfits.get(panel.babaOutfitId) : undefined;
    if (!o) issues.push({ code: "BABA_NO_OUTFIT", severity: "error", panelId: pid, message: "Baba muncul tanpa pakaian batik yang ditetapkan." });
    else {
      if (o.approvalStatus !== "approved")
        issues.push({ code: "BABA_OUTFIT_UNAPPROVED", severity: "error", panelId: pid, message: `Pakaian "${o.outfitId}" belum diluluskan.` });
      issues.push(...validateBabaOutfit(o).map((i) => ({ ...i, panelId: pid })));
    }
  }

  for (const line of panel.dialogue) {
    if (!line.jawi?.trim())
      issues.push({ code: "MISSING_JAWI", severity: "error", panelId: pid, lineId: line.lineId, message: "Teks Jawi belum disediakan." });
    else if (line.jawiStatus !== "approved")
      issues.push({ code: "JAWI_NOT_REVIEWED", severity: "warning", panelId: pid, lineId: line.lineId, message: "Teks Jawi belum diluluskan Jawi Editor." });
    if (line.contentType !== "fiction" && line.contentType !== "editorial" && !line.sourceRefId)
      issues.push({
        code: "UNSOURCED_RELIGIOUS_TEXT",
        severity: "error",
        panelId: pid,
        lineId: line.lineId,
        message: "Petikan al-Quran/hadis/kitab tanpa rujukan yang disahkan — Memerlukan Semakan Ilmiah.",
      });
    issues.push(...checkDialogueAge(line, line.speakerId ? characters.get(line.speakerId) : undefined).map((i) => ({ ...i, panelId: pid })));
  }
  return issues;
}

/** Wardrobe continuity: within one scene Baba must wear one single outfit. */
export function checkSceneWardrobe(panels: PanelRecord[]): Issue[] {
  const byScene = new Map<string, Set<string>>();
  for (const p of panels) {
    if (!p.characters.includes("baba") || !p.babaOutfitId) continue;
    const s = byScene.get(p.sceneId) ?? new Set<string>();
    s.add(p.babaOutfitId);
    byScene.set(p.sceneId, s);
  }
  const issues: Issue[] = [];
  for (const [scene, set] of byScene)
    if (set.size > 1)
      issues.push({
        code: "BATIK_SCENE_INCONSISTENT",
        severity: "error",
        message: `Babak ${scene}: Baba memakai ${set.size} pakaian batik berbeza (${[...set].join(", ")}). Corak batik mesti konsisten dalam babak yang sama.`,
      });
  return issues;
}

/** Suggests a panel status from issues; "approved" still requires a human. */
export function suggestPanelStatus(issues: Issue[], current: PanelStatus): PanelStatus {
  const errs = issues.filter((i) => i.severity === "error").map((i) => i.code);
  if (errs.some((c) => c === "CANONICAL_AGE_MISMATCH")) return "age_inconsistency";
  if (errs.some((c) => c.startsWith("BABA_") || c === "BATIK_SCENE_INCONSISTENT")) return "outfit_inconsistency";
  if (errs.some((c) => c === "UNAPPROVED_CHARACTER" || c === "UNKNOWN_CHARACTER")) return "character_inconsistency";
  if (current === "approved" && errs.length) return "needs_revision";
  return current;
}

/* ───────── Illustration prompt builder (§29) ───────── */

export const BASE_NEGATIVE_PROMPT =
  "text, letters, words, captions, speech bubbles, watermark, signature, logo, extra fingers, deformed hands, distorted face, inconsistent face, child depicted as teenager or adult, adult proportions on children, immodest clothing, depiction of prophets or messengers, copyrighted characters, studio-specific style imitation";

export const BABA_NEGATIVE_PROMPT =
  "white kopiah, serban, turban, hat, cap, beanie, t-shirt, hoodie, streetwear, singlet, suit jacket, jubah, robe, short-sleeved shirt";

export interface PromptInput {
  panel: PanelRecord;
  characters: CharacterRecord[];
  babaOutfit?: BabaOutfit;
  styleNote?: string;
}

export function buildIllustrationPrompt({ panel, characters, babaOutfit, styleNote }: PromptInput) {
  const parts: string[] = [];
  for (const c of characters.filter((c) => panel.characters.includes(c.characterId))) {
    let p = `[${c.characterId}] ${c.masterPrompt ?? coreById(c.characterId)?.basePrompt ?? c.name} (canonical age ${c.canonicalAge})`;
    if (c.characterId === "baba" && babaOutfit)
      p += ` Outfit for this scene: long-sleeved premium Malaysian batik, ${babaOutfit.motif} motif, ${babaOutfit.primaryColour}${babaOutfit.secondaryColour ? ` with ${babaOutfit.secondaryColour}` : ""}${babaOutfit.accent && babaOutfit.accent !== "Tiada" ? `, ${babaOutfit.accent} accents` : ""}${babaOutfit.fabricTexture ? `, ${babaOutfit.fabricTexture} fabric` : ""}, black songkok.`;
    const expr = panel.expression?.[c.characterId];
    const pose = panel.posture?.[c.characterId];
    if (expr) p += ` Expression: ${expr}.`;
    if (pose) p += ` Posture: ${pose}.`;
    if (c.referenceIds?.length) p += ` Use approved references: ${c.referenceIds.join(", ")}.`;
    parts.push(p);
  }
  const scene = [
    panel.location && `Location: ${panel.location}`,
    panel.camera && `Camera: ${panel.camera}`,
    panel.composition && `Composition: ${panel.composition}`,
    panel.lighting && `Lighting: ${panel.lighting}`,
    panel.timeOfDay && `Time of day: ${panel.timeOfDay}`,
  ].filter(Boolean);
  const prompt = [
    ...parts,
    ...scene,
    `Style: ${STYLE_SUFFIX}${styleNote ? `, ${styleNote}` : ""}.`,
    "Continuity: keep faces, proportions and outfits identical to approved references and previous panels in this scene.",
    "Render a clean illustration with NO text, NO speech bubbles, NO captions — dialogue is added in a separate layer.",
  ].join("\n");
  const negative = [BASE_NEGATIVE_PROMPT, panel.characters.includes("baba") ? BABA_NEGATIVE_PROMPT : ""]
    .filter(Boolean)
    .join(", ");
  return { prompt, negativePrompt: negative, aspectRatio: panel.aspectRatio ?? "4:5", characterIds: panel.characters as CharacterId[] };
}
