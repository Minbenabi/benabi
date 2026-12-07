import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { ref, getBytes, uploadBytes } from "firebase/storage";

let env: RulesTestEnvironment;
const as = (uid: string, claims: Record<string, boolean> = {}) => env.authenticatedContext(uid, claims);
const gates = { sourcesVerified: false, jawiApproved: false, scholarlyApproved: false, editorialApproved: false, founderApproved: false };

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-benabi",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
    storage: { rules: readFileSync("storage.rules", "utf8") },
  });
});
afterAll(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "comicCharacters/baba"), { characterId: "baba", canonicalAge: 35, isCore: true, approvalStatus: "approved", name: "Abdul Muhaimin" });
    await setDoc(doc(db, "comicEpisodes/e1"), { stage: "ready_to_publish", gates });
  });
});

describe("Character Bible", () => {
  it("is not readable by the public or ordinary users", async () => {
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), "comicCharacters/baba")));
    await assertFails(getDoc(doc(as("u1").firestore(), "comicCharacters/baba")));
    await assertSucceeds(getDoc(doc(as("w", { comicWriter: true }).firestore(), "comicCharacters/baba")));
  });
  it("canonical age can only be changed by the founder", async () => {
    await assertFails(updateDoc(doc(as("d", { comicDirector: true }).firestore(), "comicCharacters/baba"), { canonicalAge: 36 }));
    await assertSucceeds(updateDoc(doc(as("f", { founder: true }).firestore(), "comicCharacters/baba"), { canonicalAge: 36 }));
  });
  it("staff cannot create approved additional characters", async () => {
    const db = as("d", { comicDirector: true }).firestore();
    await assertFails(setDoc(doc(db, "comicCharacters/ustaz"), { isCore: false, approvalStatus: "approved" }));
    await assertSucceeds(setDoc(doc(db, "comicCharacters/ustaz"), { isCore: false, approvalStatus: "pending" }));
  });
});

describe("Baba outfits", () => {
  const db = () => as("cd", { characterDesigner: true }).firestore();
  it("must be black songkok + premium batik", async () => {
    await assertFails(setDoc(doc(db(), "approvedBabaOutfits/o1"), { headwear: "white_kopiah", garment: "premium_malaysian_batik", approvalStatus: "draft" }));
    await assertFails(setDoc(doc(db(), "approvedBabaOutfits/o1"), { headwear: "black_songkok", garment: "hoodie", approvalStatus: "draft" }));
    await assertSucceeds(setDoc(doc(db(), "approvedBabaOutfits/o1"), { headwear: "black_songkok", garment: "premium_malaysian_batik", approvalStatus: "draft" }));
  });
  it("only director/founder may approve", async () => {
    await assertFails(setDoc(doc(db(), "approvedBabaOutfits/o2"), { headwear: "black_songkok", garment: "premium_malaysian_batik", approvalStatus: "approved" }));
  });
});

describe("Episode publication gates", () => {
  it("cannot publish without founder, Jawi and scholarly approval", async () => {
    await assertFails(updateDoc(doc(as("p", { publisher: true }).firestore(), "comicEpisodes/e1"), { stage: "published" }));
  });
  it("a publisher cannot set the founder approval gate", async () => {
    await assertFails(updateDoc(doc(as("p", { publisher: true }).firestore(), "comicEpisodes/e1"), { "gates.founderApproved": true }));
  });
  it("publishes once all gates are approved by the right roles", async () => {
    await env.withSecurityRulesDisabled((ctx) =>
      updateDoc(doc(ctx.firestore(), "comicEpisodes/e1"), { gates: { ...gates, founderApproved: true, jawiApproved: true, scholarlyApproved: true } }),
    );
    await assertSucceeds(updateDoc(doc(as("p", { publisher: true }).firestore(), "comicEpisodes/e1"), { stage: "published" }));
  });
});

describe("AI cost control", () => {
  it("jobs start awaiting approval and only the founder approves", async () => {
    const w = as("w", { illustrator: true }).firestore();
    await assertFails(setDoc(doc(w, "aiGenerationJobs/j1"), { status: "approved" }));
    await assertSucceeds(setDoc(doc(w, "aiGenerationJobs/j1"), { status: "awaiting_approval" }));
    await assertFails(updateDoc(doc(w, "aiGenerationJobs/j1"), { status: "approved" }));
    await assertSucceeds(updateDoc(doc(as("f", { founder: true }).firestore(), "aiGenerationJobs/j1"), { status: "approved", approvedBy: "f" }));
  });
  it("API keys can never be stored in Firestore", async () => {
    await assertFails(setDoc(doc(as("f", { founder: true }).firestore(), "aiProviderSettings/x"), { apiKey: "sk-..." }));
  });
});

describe("Storage", () => {
  const png = new Uint8Array([137, 80, 78, 71]);
  it("family reference photos: founder upload only, no public read", async () => {
    const path = "private/comics/characters/maryam/ref.png";
    await assertFails(uploadBytes(ref(as("cd", { characterDesigner: true }).storage(), path), png, { contentType: "image/png" }));
    await assertSucceeds(uploadBytes(ref(as("f", { founder: true }).storage(), path), png, { contentType: "image/png" }));
    await assertFails(getBytes(ref(env.unauthenticatedContext().storage(), path)));
    await assertFails(getBytes(ref(as("i", { illustrator: true }).storage(), path)));
  });
  it("premium products are never directly readable", async () => {
    await assertFails(getBytes(ref(as("buyer").storage(), "private/products/comics/jawi/ep1.pdf")));
  });
});
