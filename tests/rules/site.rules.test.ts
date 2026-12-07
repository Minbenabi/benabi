import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { addDoc, collection, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";

/** Phase 2 — profile, research hub, articles, inquiries, user accounts. */
let env: RulesTestEnvironment;
const as = (uid: string, claims: Record<string, boolean> = {}) => env.authenticatedContext(uid, claims);
const anon = () => env.unauthenticatedContext();
const research = { title: "Kajian", status: "ongoing", visibility: "public", doi: "", url: "" };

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
    await setDoc(doc(db, "research/pub"), { ...research, visibility: "public" });
    await setDoc(doc(db, "research/priv"), { ...research, visibility: "private" });
    await setDoc(doc(db, "articles/draft"), { title: "D", slug: "d", status: "draft" });
    await setDoc(doc(db, "articles/live"), { title: "L", slug: "l", status: "published" });
    await setDoc(doc(db, "inquiries/q1"), { name: "Ali", email: "a@b.my", message: "x", status: "new" });
  });
});

describe("Founder profile", () => {
  it("is public to read but only the founder/admin can write", async () => {
    await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), "profile/founder"), { name: "A" }));
    await assertSucceeds(getDoc(doc(anon().firestore(), "profile/founder")));
    await assertFails(setDoc(doc(as("e", { editor: true }).firestore(), "profile/founder"), { name: "X" }));
    await assertFails(setDoc(doc(as("w", { comicWriter: true }).firestore(), "profile/founder"), { name: "X" }));
    await assertSucceeds(setDoc(doc(as("f", { founder: true }).firestore(), "profile/founder"), { name: "A" }));
    await assertSucceeds(setDoc(doc(as("a", { admin: true }).firestore(), "profile/founder"), { name: "A" }));
  });
  it("rejects non-https profile links (e.g. javascript:)", async () => {
    const db = as("f", { founder: true }).firestore();
    await assertFails(setDoc(doc(db, "profile/founder"), { name: "A", links: { linkedin: "javascript:alert(1)" } }));
    await assertSucceeds(setDoc(doc(db, "profile/founder"), { name: "A", links: { linkedin: "https://linkedin.com/in/x", orcid: "" } }));
  });
});

describe("Research hub", () => {
  it("hides private records from the public", async () => {
    await assertSucceeds(getDoc(doc(anon().firestore(), "research/pub")));
    await assertFails(getDoc(doc(anon().firestore(), "research/priv")));
    await assertSucceeds(getDoc(doc(as("e", { editor: true }).firestore(), "research/priv")));
  });
  it("only editors write; DOI only on accepted/published work", async () => {
    await assertFails(addDoc(collection(as("u").firestore(), "research"), research));
    const db = as("e", { editor: true }).firestore();
    await assertSucceeds(addDoc(collection(db, "research"), research));
    await assertFails(addDoc(collection(db, "research"), { ...research, doi: "10.1234/abc" })); // ongoing + DOI
    await assertFails(addDoc(collection(db, "research"), { ...research, status: "published", doi: "fake-doi" }));
    await assertSucceeds(addDoc(collection(db, "research"), { ...research, status: "published", doi: "10.1234/abc" }));
    await assertFails(addDoc(collection(db, "research"), { ...research, status: "invented" }));
  });
});

describe("Articles", () => {
  it("drafts are invisible to the public", async () => {
    await assertSucceeds(getDoc(doc(anon().firestore(), "articles/live")));
    await assertFails(getDoc(doc(anon().firestore(), "articles/draft")));
  });
  it("only editors publish, with a valid slug", async () => {
    await assertFails(updateDoc(doc(as("u").firestore(), "articles/draft"), { status: "published" }));
    const db = as("e", { editor: true }).firestore();
    await assertFails(setDoc(doc(db, "articles/x"), { title: "T", slug: "Bad Slug!", status: "draft" }));
    await assertSucceeds(setDoc(doc(db, "articles/x"), { title: "T", slug: "good-slug", status: "published" }));
  });
});

describe("Inquiries", () => {
  it("cannot be created or read by clients", async () => {
    await assertFails(addDoc(collection(anon().firestore(), "inquiries"), { name: "spam" }));
    await assertFails(addDoc(collection(as("u").firestore(), "inquiries"), { name: "spam" }));
    await assertFails(getDoc(doc(as("e", { editor: true }).firestore(), "inquiries/q1")));
    await assertSucceeds(getDoc(doc(as("f", { founder: true }).firestore(), "inquiries/q1")));
  });
  it("admins may only change status/notes, never the submitted content", async () => {
    const db = as("a", { admin: true }).firestore();
    await assertSucceeds(updateDoc(doc(db, "inquiries/q1"), { status: "in_progress", adminNote: "ok" }));
    await assertFails(updateDoc(doc(db, "inquiries/q1"), { message: "edited" }));
    await assertFails(updateDoc(doc(db, "inquiries/q1"), { status: "deleted" }));
  });
  it("rate-limit records are server-only", async () => {
    await assertFails(getDoc(doc(as("f", { founder: true }).firestore(), "rateLimits/x")));
  });
});

describe("User accounts", () => {
  it("users manage only their own allowed profile fields", async () => {
    const mine = doc(as("u1").firestore(), "users/u1");
    await assertSucceeds(setDoc(mine, { displayName: "Ali", email: "a@b.my", locale: "ms", newsletter: false }));
    await assertFails(setDoc(mine, { displayName: "Ali", roles: ["admin"] }));
    await assertFails(setDoc(mine, { displayName: "Ali", admin: true }));
    await assertFails(setDoc(doc(as("u2").firestore(), "users/u1"), { displayName: "x" }));
    await assertFails(getDoc(doc(as("u2").firestore(), "users/u1")));
  });
  it("entitlements are never client-writable", async () => {
    await assertFails(setDoc(doc(as("u1").firestore(), "users/u1/entitlements/book1"), { granted: true }));
  });
});

describe("Storage (site)", () => {
  const img = new Uint8Array([137, 80, 78, 71]);
  it("only founder/admin/editor upload public images; CV must be a PDF by an admin", async () => {
    await assertFails(uploadBytes(ref(as("u").storage(), "public/founder/p.png"), img, { contentType: "image/png" }));
    await assertSucceeds(uploadBytes(ref(as("f", { founder: true }).storage(), "public/founder/p.png"), img, { contentType: "image/png" }));
    await assertFails(uploadBytes(ref(as("e", { editor: true }).storage(), "documents/public/cv.pdf"), img, { contentType: "application/pdf" }));
    await assertFails(uploadBytes(ref(as("f", { founder: true }).storage(), "documents/public/cv.exe"), img, { contentType: "application/octet-stream" }));
    await assertSucceeds(uploadBytes(ref(as("f", { founder: true }).storage(), "documents/public/cv.pdf"), img, { contentType: "application/pdf" }));
  });
});
