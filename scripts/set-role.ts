/**
 * Grant/revoke site + Comic Universe roles via Firebase Auth custom claims (server-side only).
 *   npm run role -- <email> founder,superAdmin        grant
 *   npm run role -- <email> --clear                   remove all roles
 * Emulator: $env:FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"
 */
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { ROLES } from "../src/lib/comics/workflow";
import { SITE_ROLES } from "../src/lib/cms/roles";

const ALL_ROLES: readonly string[] = [...ROLES, ...SITE_ROLES];

const [email, roleArg] = process.argv.slice(2);
if (!email || !roleArg) {
  console.error("Usage: npm run role -- <email> <role1,role2|--clear>\nRoles: " + ALL_ROLES.join(", "));
  process.exit(1);
}
const emu = !!process.env.FIREBASE_AUTH_EMULATOR_HOST;
initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID ?? "benabi-dev", ...(emu ? {} : { credential: applicationDefault() }) });

(async () => {
  const user = await getAuth().getUserByEmail(email);
  const roles = roleArg === "--clear" ? [] : roleArg.split(",").map((r) => r.trim());
  const bad = roles.filter((r) => !ALL_ROLES.includes(r));
  if (bad.length) throw new Error("Unknown role(s): " + bad.join(", "));
  const claims = Object.fromEntries(roles.map((r) => [r, true]));
  await getAuth().setCustomUserClaims(user.uid, claims);
  console.log(`✓ ${email} → ${roles.length ? roles.join(", ") : "(no roles)"}. User must sign out and in again.`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
