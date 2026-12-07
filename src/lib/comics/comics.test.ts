import { describe, expect, it } from "vitest";
import { BABA_MANDATORY_PROMPT, CORE_CHARACTERS, coreById } from "./canon";
import {
  buildIllustrationPrompt,
  checkPanel,
  checkSceneWardrobe,
  suggestPanelStatus,
  validateBabaOutfit,
  type BabaOutfit,
  type CharacterRecord,
  type PanelRecord,
} from "./consistency";
import { canCompleteTurathStep, canTransition, nextProposalStatuses, TURATH_STEPS, type EpisodeGates } from "./workflow";

const allGates: EpisodeGates = {
  sourcesVerified: true,
  unresolvedCharacterProposals: 0,
  jawiApproved: true,
  scholarlyApproved: true,
  editorialApproved: true,
  founderApproved: true,
  unapprovedPanels: 0,
};

const chars = new Map<string, CharacterRecord>(
  CORE_CHARACTERS.map((c) => [
    c.characterId,
    { characterId: c.characterId, name: c.nickname, canonicalAge: c.canonicalAge, isCore: true, approvalStatus: "approved", dialogueBand: c.dialogueBand },
  ]),
);

const outfit = (id: string, extra: Partial<BabaOutfit> = {}): BabaOutfit => ({
  outfitId: id,
  headwear: "black_songkok",
  garment: "premium_malaysian_batik",
  cut: "long_sleeve",
  batikDesignId: "b1",
  motif: "Pucuk rebung",
  primaryColour: "Midnight Navy",
  approvalStatus: "approved",
  ...extra,
});
const outfits = new Map([["o1", outfit("o1")], ["o2", outfit("o2", { primaryColour: "Maroon" })]]);

const panel = (p: Partial<PanelRecord>): PanelRecord => ({ panelId: "p1", sceneId: "s1", characters: [], dialogue: [], status: "generated", ...p });

describe("canon", () => {
  it("has exactly the five official characters with canonical ages", () => {
    expect(CORE_CHARACTERS.map((c) => [c.characterId, c.canonicalAge])).toEqual([
      ["baba", 35],
      ["mama", 31],
      ["maryam", 9],
      ["sofiya", 7],
      ["syaima", 4],
    ]);
  });
  it("Baba uses the mandatory prompt with black songkok and batik", () => {
    expect(coreById("baba")!.basePrompt).toBe(BABA_MANDATORY_PROMPT);
    expect(BABA_MANDATORY_PROMPT).toMatch(/black songkok/);
    expect(BABA_MANDATORY_PROMPT).toMatch(/Malaysian batik/);
  });
});

describe("Baba outfit rules", () => {
  it("accepts black songkok + premium batik", () => {
    expect(validateBabaOutfit(outfit("x"))).toEqual([]);
  });
  it("rejects other headwear and garments", () => {
    const codes = validateBabaOutfit({ headwear: "white_kopiah", garment: "hoodie" }).map((i) => i.code);
    expect(codes).toContain("BABA_WRONG_HEADWEAR");
    expect(codes).toContain("BABA_WRONG_GARMENT");
  });
  it("catches prohibited items hidden in the description", () => {
    const i = validateBabaOutfit({ headwear: "black_songkok", garment: "premium_malaysian_batik", description: "batik with a T-shirt underneath" });
    expect(i.some((x) => x.message.includes("t-shirt"))).toBe(true);
  });
  it("flags Baba without an outfit and unapproved outfits", () => {
    expect(checkPanel(panel({ characters: ["baba"] }), chars, outfits).map((i) => i.code)).toContain("BABA_NO_OUTFIT");
    const o = new Map([["d", outfit("d", { approvalStatus: "draft" })]]);
    expect(checkPanel(panel({ characters: ["baba"], babaOutfitId: "d" }), chars, o).map((i) => i.code)).toContain("BABA_OUTFIT_UNAPPROVED");
  });
});

describe("wardrobe continuity", () => {
  it("allows one outfit per scene and different outfits across scenes", () => {
    const ps = [
      panel({ panelId: "a", sceneId: "s1", characters: ["baba"], babaOutfitId: "o1" }),
      panel({ panelId: "b", sceneId: "s1", characters: ["baba"], babaOutfitId: "o1" }),
      panel({ panelId: "c", sceneId: "s2", characters: ["baba"], babaOutfitId: "o2" }),
    ];
    expect(checkSceneWardrobe(ps)).toEqual([]);
  });
  it("flags batik change inside the same scene", () => {
    const ps = [
      panel({ panelId: "a", sceneId: "s1", characters: ["baba"], babaOutfitId: "o1" }),
      panel({ panelId: "b", sceneId: "s1", characters: ["baba"], babaOutfitId: "o2" }),
    ];
    expect(checkSceneWardrobe(ps)[0].code).toBe("BATIK_SCENE_INCONSISTENT");
  });
});

describe("character & age consistency", () => {
  it("rejects unapproved additional characters", () => {
    const m = new Map(chars);
    m.set("ustaz_ali", { characterId: "ustaz_ali", name: "Ustaz Ali", canonicalAge: 50, isCore: false, approvalStatus: "pending" });
    const issues = checkPanel(panel({ characters: ["maryam", "ustaz_ali"] }), m, outfits);
    expect(issues.map((i) => i.code)).toContain("UNAPPROVED_CHARACTER");
    expect(suggestPanelStatus(issues, "generated")).toBe("character_inconsistency");
  });
  it("detects a changed canonical age", () => {
    const m = new Map(chars);
    m.set("syaima", { ...m.get("syaima")!, canonicalAge: 6 });
    const issues = checkPanel(panel({ characters: ["syaima"] }), m, outfits);
    expect(suggestPanelStatus(issues, "generated")).toBe("age_inconsistency");
  });
  it("warns when a 4-year-old gets long or academic dialogue", () => {
    const issues = checkPanel(
      panel({
        characters: ["syaima"],
        dialogue: [
          {
            lineId: "l1",
            speakerId: "syaima",
            kind: "dialogue",
            contentType: "fiction",
            rumi: "Baba, apakah paradigma epistemologi yang mendasari metodologi ini secara konseptual dan signifikan?",
            jawi: "x",
            jawiStatus: "approved",
          },
        ],
      }),
      chars,
      outfits,
    );
    expect(issues.some((i) => i.code === "AGE_INAPPROPRIATE_DIALOGUE")).toBe(true);
  });
  it("requires Jawi text and sources for religious quotations", () => {
    const issues = checkPanel(
      panel({
        characters: ["mama"],
        dialogue: [{ lineId: "l1", speakerId: "mama", kind: "dialogue", contentType: "hadith", rumi: "…", jawiStatus: "missing" }],
      }),
      chars,
      outfits,
    );
    const codes = issues.map((i) => i.code);
    expect(codes).toContain("MISSING_JAWI");
    expect(codes).toContain("UNSOURCED_RELIGIOUS_TEXT");
  });
});

describe("illustration prompt", () => {
  it("includes canonical ages, Baba attire, no-text rule and negative prompt", () => {
    const { prompt, negativePrompt } = buildIllustrationPrompt({
      panel: panel({ characters: ["baba", "syaima"], babaOutfitId: "o1", location: "Ruang tamu", camera: "medium shot" }),
      characters: [...chars.values()],
      babaOutfit: outfits.get("o1"),
    });
    expect(prompt).toContain("canonical age 35");
    expect(prompt).toContain("canonical age 4");
    expect(prompt).toContain("black songkok");
    expect(prompt).toContain("Pucuk rebung");
    expect(prompt).toMatch(/NO text/);
    expect(negativePrompt).toMatch(/speech bubbles/);
    expect(negativePrompt).toMatch(/beanie/);
  });
});

describe("episode workflow", () => {
  const writer = { comicWriter: true };
  const founder = { founder: true };
  it("forbids skipping stages", () => {
    expect(canTransition("idea", "script_draft", founder, allGates).ok).toBe(false);
  });
  it("enforces role per stage", () => {
    expect(canTransition("source_verification", "script_draft", writer, allGates).ok).toBe(true);
    expect(canTransition("final_editorial_review", "founder_approval", writer, allGates).ok).toBe(false);
  });
  it("blocks publication without founder approval / Jawi / scholarly review", () => {
    const r = canTransition("ready_to_publish", "published", founder, { ...allGates, founderApproved: false, jawiApproved: false, scholarlyApproved: false });
    expect(r.ok).toBe(false);
    expect(r.reasons.join(" ")).toMatch(/pengasas/);
    expect(r.reasons.join(" ")).toMatch(/Jawi/);
  });
  it("blocks past source verification when sources are unverified", () => {
    expect(canTransition("source_verification", "script_draft", writer, { ...allGates, sourcesVerified: false }).reasons[0]).toMatch(/Semakan Ilmiah/);
  });
  it("lets editors send work back", () => {
    expect(canTransition("visual_review", "storyboard", { comicEditor: true }, allGates).ok).toBe(true);
    expect(canTransition("visual_review", "storyboard", writer, allGates).ok).toBe(false);
  });
});

describe("additional character proposals", () => {
  it("only the founder can approve, reject or replace", () => {
    expect(nextProposalStatuses("founder_review", { comicDirector: true })).toEqual([]);
    expect(nextProposalStatuses("founder_review", { founder: true })).toEqual(["character_design", "proposed", "rejected", "replaced"]);
  });
  it("staff can submit a proposal for founder review", () => {
    expect(nextProposalStatuses("proposed", { comicWriter: true })).toEqual(["founder_review"]);
  });
});

describe("turath adaptation workflow", () => {
  it("has 24 ordered steps", () => expect(TURATH_STEPS).toHaveLength(24));
  it("requires earlier steps first and reviewer roles for review steps", () => {
    const steps = TURATH_STEPS.map(() => "not_started" as const);
    expect(canCompleteTurathStep(3, steps, { turathResearcher: true }).ok).toBe(false);
    const done = TURATH_STEPS.map((_, i) => (i < 4 ? "done" : "not_started")) as ("done" | "not_started")[];
    expect(canCompleteTurathStep(4, done, { comicWriter: true }).ok).toBe(false);
    expect(canCompleteTurathStep(4, done, { academicReviewer: true }).ok).toBe(true);
  });
});
