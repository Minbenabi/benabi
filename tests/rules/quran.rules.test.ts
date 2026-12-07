import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { addDoc, collection, deleteDoc, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { deleteObject, getBytes, ref, uploadBytes } from "firebase/storage";

/** BENABI QURAN — recordings workflow, review trail, private masters, public streaming. */
let env: RulesTestEnvironment;
const as = (uid: string, claims: Record<string, boolean> = {}) => env.authenticatedContext(uid, claims);
const anon = () => env.unauthenticatedContext();
const seg = [{ surah: 1, from: 1, to: 7, startSec: 0, endSec: 60 }];
const base = { title: "Al-Fatihah", kind: "surah", segments: seg, durationSec: 60, downloadAllowed: false, featured: false, version: 1 };
const EDITOR = { quranEditor: true };
const TAJWID = { tajwidReviewer: true };
const FOUNDER = { founder: true };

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
    await setDoc(doc(db, "quranRecordings/draft"), { ...base, status: "tajwid_review" });
    await setDoc(doc(db, "quranRecordings/ok"), { ...base, status: "approved" });
    await setDoc(doc(db, "quranRecordings/live"), {
      ...base, status: "published", streamingPath: "public/quran/streaming/live/a.mp3", streamingUrl: "https://x/a.mp3",
    });
  });
});

describe("Quran recordings (Firestore)", () => {
  it("the public sees only published recordings", async () => {
    await assertSucceeds(getDoc(doc(anon().firestore(), "quranRecordings/live")));
    await assertFails(getDoc(doc(anon().firestore(), "quranRecordings/draft")));
    await assertFails(getDoc(doc(as("u").firestore(), "quranRecordings/ok")));
    await assertSucceeds(getDoc(doc(as("t", TAJWID).firestore(), "quranRecordings/draft")));
  });

  it("editors create drafts only; never published, never without segments", async () => {
    const db = as("e", EDITOR).firestore();
    await assertSucceeds(addDoc(collection(db, "quranRecordings"), { ...base, status: "uploaded" }));
    await assertFails(addDoc(collection(db, "quranRecordings"), { ...base, status: "published", streamingPath: "public/quran/streaming/x/a.mp3" }));
    await assertFails(addDoc(collection(db, "quranRecordings"), { ...base, status: "uploaded", segments: [] }));
    await assertFails(addDoc(collection(db, "quranRecordings"), { ...base, status: "uploaded", masterPath: "public/master.wav" }));
    await assertFails(addDoc(collection(as("u").firestore(), "quranRecordings"), { ...base, status: "uploaded" }));
  });

  it("only a tajwid reviewer approves; only a publisher publishes", async () => {
    await assertFails(updateDoc(doc(as("e", EDITOR).firestore(), "quranRecordings/draft"), { status: "approved" }));
    await assertSucceeds(updateDoc(doc(as("t", TAJWID).firestore(), "quranRecordings/draft"), { status: "approved" }));
    const pub = { status: "published", streamingPath: "public/quran/streaming/ok/a.mp3", streamingUrl: "https://x/a.mp3" };
    await assertFails(updateDoc(doc(as("e", EDITOR).firestore(), "quranRecordings/ok"), pub));
    await assertFails(updateDoc(doc(as("t", TAJWID).firestore(), "quranRecordings/ok"), pub));
    await assertSucceeds(updateDoc(doc(as("f", FOUNDER).firestore(), "quranRecordings/ok"), pub));
  });

  it("review stages cannot be skipped and a public copy requires published status", async () => {
    await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), "quranRecordings/new"), { ...base, status: "uploaded" }));
    const f = as("f", FOUNDER).firestore();
    await assertFails(updateDoc(doc(f, "quranRecordings/new"), { status: "published", streamingPath: "public/quran/streaming/new/a.mp3" }));
    await assertFails(updateDoc(doc(f, "quranRecordings/ok"), { status: "published" })); // no streaming copy
    await assertFails(updateDoc(doc(f, "quranRecordings/ok"), { streamingPath: "public/quran/streaming/ok/a.mp3" })); // copy while unpublished
  });

  it("approved/published audio can't be silently edited by editors", async () => {
    const e = as("e", EDITOR).firestore();
    await assertFails(updateDoc(doc(e, "quranRecordings/ok"), { segments: [{ ...seg[0], to: 6 }] }));
    await assertFails(updateDoc(doc(e, "quranRecordings/live"), { title: "X" }));
    await assertSucceeds(updateDoc(doc(e, "quranRecordings/ok"), { status: "tajwid_review" })); // send back for review
    await assertSucceeds(updateDoc(doc(e, "quranRecordings/draft"), { notes: "pembetulan" }));
  });

  it("published recordings can't be deleted; unpublish is publisher-only", async () => {
    await assertFails(deleteDoc(doc(as("f", FOUNDER).firestore(), "quranRecordings/live")));
    await assertFails(updateDoc(doc(as("e", EDITOR).firestore(), "quranRecordings/live"), { status: "approved", streamingPath: "", streamingUrl: "" }));
    await assertSucceeds(updateDoc(doc(as("f", FOUNDER).firestore(), "quranRecordings/live"), { status: "approved", streamingPath: "", streamingUrl: "" }));
  });

  it("review trail is append-only and tajwid decisions need a tajwid reviewer", async () => {
    const t = as("t", TAJWID).firestore();
    const r = await assertSucceeds(addDoc(collection(t, "quranRecordings/draft/reviews"), { stage: "tajwid", decision: "approve", by: "t", note: "" }));
    await assertFails(updateDoc(r, { decision: "changes" }));
    await assertFails(deleteDoc(r));
    await assertFails(addDoc(collection(as("e", EDITOR).firestore(), "quranRecordings/draft/reviews"), { stage: "tajwid", decision: "approve", by: "e" }));
    await assertFails(addDoc(collection(t, "quranRecordings/draft/reviews"), { stage: "tajwid", decision: "approve", by: "someone-else" }));
  });

  it("settings are public to read and publisher-only to write", async () => {
    await assertSucceeds(getDoc(doc(anon().firestore(), "quranSettings/site")));
    await assertFails(setDoc(doc(as("e", EDITOR).firestore(), "quranSettings/site"), { downloadsEnabled: true }));
    await assertSucceeds(setDoc(doc(as("f", FOUNDER).firestore(), "quranSettings/site"), { downloadsEnabled: true }));
  });
});

describe("Quran audio (Storage)", () => {
  const mp3 = new Uint8Array([73, 68, 51, 3]);
  const wav = { contentType: "audio/wav" };
  it("masters and review files are never public", async () => {
    await assertSucceeds(uploadBytes(ref(as("e", EDITOR).storage(), "private/quran/master-recordings/r1/m.wav"), mp3, wav));
    await assertSucceeds(uploadBytes(ref(as("e", EDITOR).storage(), "private/quran/review-recordings/r1/s.mp3"), mp3, { contentType: "audio/mpeg" }));
    await assertFails(getBytes(ref(anon().storage(), "private/quran/master-recordings/r1/m.wav")));
    await assertFails(getBytes(ref(as("u").storage(), "private/quran/review-recordings/r1/s.mp3")));
    await assertSucceeds(getBytes(ref(as("t", TAJWID).storage(), "private/quran/review-recordings/r1/s.mp3")));
  });
  it("rejects non-audio and lossless files in the streaming area", async () => {
    await assertFails(uploadBytes(ref(as("e", EDITOR).storage(), "private/quran/review-recordings/r1/x.exe"), mp3, { contentType: "application/octet-stream" }));
    await assertFails(uploadBytes(ref(as("e", EDITOR).storage(), "private/quran/review-recordings/r1/x.wav"), mp3, wav));
    await assertFails(uploadBytes(ref(as("u").storage(), "private/quran/master-recordings/r1/m.wav"), mp3, wav));
  });
  it("only publishers write public streaming copies; anyone may stream them", async () => {
    const path = "public/quran/streaming/r1/s.mp3";
    await assertFails(uploadBytes(ref(as("e", EDITOR).storage(), path), mp3, { contentType: "audio/mpeg" }));
    await assertFails(uploadBytes(ref(as("f", FOUNDER).storage(), path), mp3, wav));
    await assertSucceeds(uploadBytes(ref(as("f", FOUNDER).storage(), path), mp3, { contentType: "audio/mpeg" }));
    await assertSucceeds(getBytes(ref(anon().storage(), path)));
    await assertFails(deleteObject(ref(as("e", EDITOR).storage(), path)));
    await assertSucceeds(deleteObject(ref(as("f", FOUNDER).storage(), path)));
  });
});
