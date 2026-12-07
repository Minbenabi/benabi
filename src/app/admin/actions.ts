"use server";

import { updateTag } from "next/cache";
import { adminAuth, isAdminConfigured } from "@/lib/firebase/admin";
import { TAGS } from "@/lib/cms/data";
import { isSiteAdmin, isSiteEditor, type SiteClaims } from "@/lib/cms/roles";
import { QURAN_TAG } from "@/lib/quran/data";
import { isQuranPublisher } from "@/lib/quran/model";

type Area = keyof typeof TAGS | "quran";

/**
 * Called by the Admin CMS after a successful Firestore write so public pages
 * show the change immediately. The caller proves its role with a Firebase ID
 * token; the write itself was already authorised by Security Rules.
 */
export async function refreshPublic(idToken: string, areas: Area[]): Promise<{ ok: boolean; error?: string }> {
  if (!isAdminConfigured()) return { ok: false, error: "Pelayan belum dikonfigurasi untuk Firebase Admin." };
  let claims: SiteClaims;
  try {
    claims = (await adminAuth().verifyIdToken(idToken)) as SiteClaims;
  } catch {
    return { ok: false, error: "Sesi tidak sah. Sila log masuk semula." };
  }
  for (const a of areas) {
    if (a === "quran") {
      // Only publish/unpublish changes what the public sees.
      if (!isQuranPublisher(claims)) return { ok: false, error: "Tiada kebenaran." };
      updateTag(QURAN_TAG);
      continue;
    }
    if (!(a in TAGS)) continue;
    const allowed = a === "profile" ? isSiteAdmin(claims) : isSiteEditor(claims);
    if (!allowed) return { ok: false, error: "Tiada kebenaran." };
    updateTag(TAGS[a as keyof typeof TAGS]);
  }
  return { ok: true };
}
