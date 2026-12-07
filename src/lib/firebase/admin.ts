import "server-only";
import { getApps, initializeApp, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Firebase Admin — server only.
 * On Firebase App Hosting, credentials come from the runtime service account.
 * Locally, run the Emulator Suite (FIRESTORE_EMULATOR_HOST is set by `firebase emulators:exec`)
 * or set GOOGLE_APPLICATION_CREDENTIALS. Never commit service-account keys.
 */
export function adminApp() {
  return (
    getApps()[0] ??
    initializeApp({
      ...(process.env.FIRESTORE_EMULATOR_HOST ? {} : { credential: applicationDefault() }),
      projectId: process.env.FIREBASE_PROJECT_ID ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    })
  );
}

export const adminDb = () => getFirestore(adminApp());
export const adminAuth = () => getAuth(adminApp());

export function isAdminConfigured() {
  return Boolean(
    process.env.FIRESTORE_EMULATOR_HOST ||
      process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      process.env.K_SERVICE || // Cloud Run / App Hosting runtime
      process.env.FIREBASE_CONFIG,
  );
}
