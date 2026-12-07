import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { InquirySchema } from "@/lib/cms/model";

const MAX_PER_DAY = 5;

/**
 * Collaboration / contact form. Writes `inquiries/{id}` with the Admin SDK
 * (clients cannot create inquiries directly — see firestore.rules).
 * Rate limit: 5 per day per IP and per email, tracked by salted hashes only
 * (no raw IP is stored).
 */
export async function POST(req: Request) {
  const parsed = InquirySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return Response.json({ error: "Sila semak maklumat borang.", fields }, { status: 400 });
  }
  if (!isAdminConfigured()) {
    return Response.json({ error: "Borang belum dibuka. Sila cuba lagi kemudian." }, { status: 503 });
  }

  // Drop the honeypot and consent flag; consent is recorded as a structured field below.
  const data = Object.fromEntries(Object.entries(parsed.data).filter(([k]) => k !== "website" && k !== "consent"));
  const email = parsed.data.email;
  const day = new Date().toISOString().slice(0, 10);
  const salt = process.env.RATE_LIMIT_SALT ?? "benabi";
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const keys = [`ip:${ip}`, `email:${email}`].map((k) => createHash("sha256").update(`${salt}|${day}|${k}`).digest("hex"));

  const db = adminDb();
  try {
    await db.runTransaction(async (tx) => {
      const refs = keys.map((k) => db.collection("rateLimits").doc(k));
      const snaps = await Promise.all(refs.map((r) => tx.get(r)));
      if (snaps.some((s) => (s.get("count") ?? 0) >= MAX_PER_DAY)) throw new Error("RATE_LIMIT");
      const expireAt = new Date(Date.now() + 2 * 86_400_000); // set a Firestore TTL policy on this field
      refs.forEach((r) => tx.set(r, { count: FieldValue.increment(1), expireAt }, { merge: true }));
      tx.create(db.collection("inquiries").doc(), {
        ...data,
        status: "new",
        consent: { given: true, text: "inquiry-v1", at: new Date() },
        createdAt: FieldValue.serverTimestamp(),
      });
    });
  } catch (e) {
    if ((e as Error).message === "RATE_LIMIT") {
      return Response.json({ error: "Terlalu banyak permohonan hari ini. Sila cuba esok." }, { status: 429 });
    }
    console.error("[inquiries]", e);
    return Response.json({ error: "Ralat pelayan. Sila cuba lagi." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
