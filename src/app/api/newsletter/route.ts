import { createHash } from "node:crypto";
import { z } from "zod";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";

const Body = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  name: z.string().trim().max(120).optional().or(z.literal("")),
  consent: z.literal(true),
  website: z.string().max(0).optional().or(z.null()), // honeypot must stay empty
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Sila masukkan e-mel yang sah dan berikan persetujuan." }, { status: 400 });
  }
  if (!isAdminConfigured()) {
    return Response.json({ error: "Langganan belum dibuka. Sila cuba lagi kemudian." }, { status: 503 });
  }

  const { email, name } = parsed.data;
  // Document ID = hash of email → idempotent, and the email is not exposed in the ID.
  const id = createHash("sha256").update(email).digest("hex");
  await adminDb()
    .collection("newsletterSubscribers")
    .doc(id)
    .set(
      {
        email,
        name: name || null,
        status: "pending", // becomes "confirmed" after double opt-in (Cloud Function, Phase 2)
        consent: { given: true, text: "newsletter-v1", at: new Date() },
        source: "homepage",
        createdAt: new Date(),
      },
      { merge: true },
    );

  return Response.json({ ok: true });
}
