/**
 * Seed BENABI Comic Universe core data (five official characters, Baba signature
 * configuration, proposed series). Idempotent: existing founder-edited fields are
 * never overwritten — only missing documents/fields are created.
 *
 *   Emulator:  $env:FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; npm run seed:comics
 *   Real project (dev only): set GOOGLE_APPLICATION_CREDENTIALS, FIREBASE_PROJECT_ID=benabi-dev
 */
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { BABA_IDENTITY, CORE_CHARACTERS, SERIES_PROPOSALS } from "../src/lib/comics/canon";

const projectId = process.env.FIREBASE_PROJECT_ID ?? "benabi-dev";
if (!process.env.FIRESTORE_EMULATOR_HOST && projectId !== "benabi-dev") {
  console.error(`Refusing to seed "${projectId}". Seeding real data is only allowed on benabi-dev or the emulator.`);
  process.exit(1);
}
initializeApp({ projectId, ...(process.env.FIRESTORE_EMULATOR_HOST ? {} : { credential: applicationDefault() }) });
const db = getFirestore();

/** Fields the founder must complete & approve. Left null on purpose — never invented. */
const PENDING_FIELDS = {
  physical: { faceShape: null, eyeShape: null, skinTone: null, facialCharacteristics: null, bodyProportions: null, heightReference: null, distinguishingFeatures: null },
  personality: { traits: [], strengths: [], weaknesses: [], interests: [], hobbies: [], emotionalResponses: null, speechStyle: null, goals: null, developmentArc: null },
  fictionalBiography: null,
  approvedReferenceIds: [],
  negativePrompt: null,
};

async function main() {
  const batch = db.batch();
  let created = 0;
  for (const c of CORE_CHARACTERS) {
    const ref = db.collection("comicCharacters").doc(c.characterId);
    const snap = await ref.get();
    if (snap.exists) {
      console.log(`• ${c.characterId}: exists — left unchanged`);
      continue;
    }
    batch.set(ref, {
      characterId: c.characterId,
      name: c.name,
      nickname: c.nickname,
      canonicalAge: c.canonicalAge,
      gender: c.gender,
      role: c.role,
      roleMs: c.roleMs,
      relationship: c.relationship,
      isCore: true,
      dialogueBand: c.dialogueBand,
      approvalStatus: "approved", // core cast is approved by the master prompt
      visualApprovalStatus: "pending_reference_approval",
      masterPrompt: c.basePrompt,
      ...(c.characterId === "baba"
        ? {
            signatureHeadwear: c.signatureHeadwear,
            signatureOutfit: c.signatureOutfit,
            allowedOutfitVariation: c.allowedOutfitVariation,
            signatureRules: { headwear: BABA_IDENTITY.headwear, garment: BABA_IDENTITY.garment, defaultCut: BABA_IDENTITY.defaultCut },
          }
        : {}),
      ...PENDING_FIELDS,
      version: 1,
      governance: {
        imagePermission: "not_granted",
        commercialUsePermission: "not_granted",
        aiProcessingConsent: "not_granted",
        publicationPermission: "not_granted",
        privacy: "private",
      },
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    batch.set(db.collection("characterVersions").doc(`${c.characterId}_v1`), {
      characterId: c.characterId,
      version: 1,
      note: "Seed from master prompt V3",
      createdAt: FieldValue.serverTimestamp(),
    });
    created++;
  }

  SERIES_PROPOSALS.forEach((s, i) =>
    batch.set(
      db.collection("comicSeries").doc(s.slug),
      { slug: s.slug, title: s.title, focus: s.focus, order: i + 1, status: "proposed", createdAt: FieldValue.serverTimestamp() },
      { merge: true },
    ),
  );

  await batch.commit();
  console.log(`✓ Seeded ${created} new character(s) and ${SERIES_PROPOSALS.length} proposed series into ${projectId}.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
