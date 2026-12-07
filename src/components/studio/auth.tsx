"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onIdTokenChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { isComicStaff, ROLE_LABELS, ROLES, type Claims } from "@/lib/comics/workflow";

export const firebaseConfigured = Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);

type Ctx = { user: User; claims: Claims };
const StudioCtx = createContext<Ctx | null>(null);
export const useStudio = () => {
  const c = useContext(StudioCtx);
  if (!c) throw new Error("useStudio outside StudioGuard");
  return c;
};

type GuardProps = {
  children: React.ReactNode;
  /** Which claims grant access. */
  allow: (claims: Claims) => boolean;
  /** Area name shown on sign-in / restricted screens. */
  area: string;
  /** Example role for the "restricted" screen. */
  roleHint: string;
};

export function StudioGuard({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={isComicStaff} area="BENABI Comic Studio" roleHint="comicWriter">
      {children}
    </RoleGuard>
  );
}

/** Client-side gate (UX only — Firestore/Storage Security Rules are the real enforcement). */
export function RoleGuard({ children, allow, area, roleHint }: GuardProps) {
  const [state, setState] = useState<{ loading: boolean; user: User | null; claims: Claims }>({ loading: true, user: null, claims: {} });

  useEffect(() => {
    if (!firebaseConfigured) return;
    return onIdTokenChanged(auth(), async (user) => {
      if (!user) return setState({ loading: false, user: null, claims: {} });
      try {
        const claims = (await user.getIdTokenResult(true)).claims as Claims;
        setState({ loading: false, user, claims });
      } catch {
        // Revoked/disabled/deleted account or expired session: drop it and show sign-in.
        await signOut(auth()).catch(() => {});
        setState({ loading: false, user: null, claims: {} });
      }
    });
  }, []);

  if (!firebaseConfigured) return <SetupNotice />;
  if (state.loading) return <p className="p-10 text-muted">Memuatkan…</p>;
  if (!state.user) return <SignIn area={area} />;
  if (!allow(state.claims))
    return (
      <Shell>
        <h1 className="font-serif text-3xl">Akses terhad</h1>
        <p className="mt-3 text-muted">
          Akaun <b>{state.user.email}</b> belum diberi peranan untuk {area}. Pengasas boleh memberi peranan dengan:
        </p>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-surface p-4 text-sm">npm run role -- {state.user.email} {roleHint}</pre>
        <button className="btn-ghost mt-6" onClick={() => signOut(auth())}>Log keluar</button>
      </Shell>
    );
  return <StudioCtx.Provider value={{ user: state.user, claims: state.claims }}>{children}</StudioCtx.Provider>;
}

export function RoleBadges() {
  const { claims } = useStudio();
  const held = ROLES.filter((r) => claims[r]);
  return (
    <div className="flex flex-wrap gap-1.5">
      {held.map((r) => (
        <span key={r} className="rounded-full border border-gold/50 px-2 py-0.5 text-[0.65rem] tracking-wider text-gold-deep uppercase dark:text-gold">
          {ROLE_LABELS[r]}
        </span>
      ))}
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-xl px-5 py-24">{children}</div>;
}

function SetupNotice() {
  return (
    <Shell>
      <p className="eyebrow">Admin BENABI</p>
      <h1 className="mt-3 font-serif text-4xl">Firebase belum dikonfigurasi</h1>
      <p className="mt-4 text-muted">
        Halaman ini memerlukan Firebase Authentication dan Firestore. Salin <code>.env.example</code> ke <code>.env.local</code> dan isi
        konfigurasi projek <code>benabi-dev</code>, atau jalankan Emulator Suite. Lihat <code>docs/FIREBASE_SETUP.md</code>.
      </p>
    </Shell>
  );
}

function SignIn({ area }: { area: string }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setErr("");
    try {
      await fn();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell>
      <p className="eyebrow">{area}</p>
      <h1 className="mt-3 font-serif text-4xl">Log masuk pasukan BENABI</h1>
      <button disabled={busy} className="btn-primary mt-8" onClick={() => run(() => signInWithPopup(auth(), new GoogleAuthProvider()))}>
        Log masuk dengan Google
      </button>
      <form
        className="mt-8 grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          run(() => signInWithEmailAndPassword(auth(), String(f.get("email")), String(f.get("password"))));
        }}
      >
        <input name="email" type="email" required placeholder="E-mel" className="input" autoComplete="email" />
        <input name="password" type="password" required placeholder="Kata laluan" className="input" autoComplete="current-password" />
        <button disabled={busy} className="btn-ghost justify-center">Log masuk dengan e-mel</button>
      </form>
      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
    </Shell>
  );
}

export { signOut, auth };
