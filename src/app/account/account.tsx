"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { firebaseConfigured } from "@/components/studio/auth";
import { T } from "@/components/i18n";
import { useT } from "@/components/lang-client";
import type { DictKey } from "@/lib/i18n";

/** Friendly messages (DICT keys) for common Firebase Auth errors (never reveals whether an email exists). */
function authMessage(e: unknown): DictKey {
  const code = (e as { code?: string }).code ?? "";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(code)) return "acc.e.invalid";
  if (code === "auth/email-already-in-use") return "acc.e.inUse";
  if (code === "auth/weak-password") return "acc.e.weak";
  if (code === "auth/too-many-requests") return "acc.e.tooMany";
  if (code === "auth/popup-closed-by-user") return "acc.e.popup";
  if (code === "unverified") return "acc.e.unverified";
  return "acc.e.generic";
}

/** Creates users/{uid} on first sign-in (only fields allowed by firestore.rules). */
async function ensureUserDoc(u: User, displayName?: string) {
  const r = doc(db(), "users", u.uid);
  if ((await getDoc(r)).exists()) return;
  await setDoc(r, { displayName: (displayName ?? u.displayName ?? "").slice(0, 80), email: u.email ?? "", locale: "ms", newsletter: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
}

export function Account() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => (firebaseConfigured ? onAuthStateChanged(auth(), setUser) : undefined), []);

  if (!firebaseConfigured)
    return <Note title="acc.closedT"><T k="acc.closedB" /></Note>;
  if (user === undefined) return <p className="text-center text-muted"><T k="acc.loading" /></p>;
  return user ? <Profile user={user} /> : <AuthForms />;
}

function AuthForms() {
  const tr = useT();
  const [mode, setMode] = useState<"signin" | "register" | "reset">("signin");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: DictKey } | null>(null);

  async function run(fn: () => Promise<unknown>, okText?: DictKey) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (okText) setMsg({ ok: true, text: okText });
    } catch (e) {
      setMsg({ ok: false, text: authMessage(e) });
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    if (mode === "signin") return run(() => signInWithEmailAndPassword(auth(), email, password));
    if (mode === "reset")
      // Same message whether or not the address exists (no account enumeration).
      return run(() => sendPasswordResetEmail(auth(), email).catch((e) => { if ((e as { code?: string }).code !== "auth/user-not-found") throw e; }), "acc.resetSent");
    const name = String(f.get("name") ?? "").trim();
    if (password.length < 8) return setMsg({ ok: false, text: "acc.pwMin" });
    if (password !== f.get("password2")) return setMsg({ ok: false, text: "acc.pwMismatch" });
    return run(async () => {
      const { user } = await createUserWithEmailAndPassword(auth(), email, password);
      if (name) await updateProfile(user, { displayName: name });
      await ensureUserDoc(user, name);
      await sendEmailVerification(user);
    });
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="mx-auto max-w-md rounded-3xl border-2 border-line bg-surface p-6 shadow-sm sm:p-8">
      <div className="flex gap-1 rounded-full border-2 border-line bg-bg p-1 text-sm" role="tablist">
        {([["signin", "acc.signin"], ["register", "acc.register"]] as const).map(([m, l]) => (
          <button key={m} role="tab" aria-selected={mode === m} className={`flex-1 rounded-full px-4 py-2 font-semibold ${mode === m ? "bg-sun text-ink" : "text-muted"}`} onClick={() => { setMode(m); setMsg(null); }}><T k={l} /></button>
        ))}
      </div>

      {mode !== "reset" && (
        <button
          className="btn-ghost mt-6 w-full justify-center"
          disabled={busy}
          onClick={() => run(async () => { const { user } = await signInWithPopup(auth(), new GoogleAuthProvider()); await ensureUserDoc(user); })}
        >
          <T k="acc.google" />
        </button>
      )}
      {mode !== "reset" && <p className="my-5 text-center text-xs tracking-wider text-muted uppercase"><T k="acc.or" /></p>}

      <form onSubmit={onSubmit} className="grid gap-3">
        {mode === "reset" && <p className="text-sm text-muted"><T k="acc.resetLead" /></p>}
        {mode === "register" && <input name="name" placeholder={tr("acc.name")} maxLength={80} autoComplete="name" className="input" />}
        <input name="email" type="email" required placeholder={tr("form.email")} autoComplete="email" dir="ltr" className="input !rounded-xl" />
        {mode !== "reset" && (
          <input name="password" type="password" required minLength={mode === "register" ? 8 : undefined} placeholder={tr("acc.password")} autoComplete={mode === "register" ? "new-password" : "current-password"} className="input" />
        )}
        {mode === "register" && <input name="password2" type="password" required placeholder={tr("acc.password2")} autoComplete="new-password" className="input" />}
        {mode === "register" && (
          <p className="text-xs text-muted"><T k="acc.agree" /> <Link href="/terms" className="underline"><T k="acc.terms" /></Link> <T k="acc.and" /> <Link href="/privacy" className="underline"><T k="form.privacy" /></Link>.</p>
        )}
        <button className="btn-primary justify-center" disabled={busy}>
          <T k={busy ? "acc.wait" : mode === "signin" ? "acc.signin" : mode === "register" ? "acc.registerBtn" : "acc.sendLink"} />
        </button>
      </form>
      {msg && <p className={`mt-4 text-sm ${msg.ok ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"}`} role="status"><T k={msg.text} /></p>}
      <p className="mt-6 text-center text-sm">
        {mode === "reset" ? (
          <button className="underline" onClick={() => { setMode("signin"); setMsg(null); }}><span aria-hidden className="inline-block rtl:rotate-180">←</span> <T k="acc.back" /></button>
        ) : (
          <button className="text-muted underline" onClick={() => { setMode("reset"); setMsg(null); }}><T k="acc.forgot" /></button>
        )}
      </p>
    </div>
    </div>
  );
}

function Profile({ user }: { user: User }) {
  const [name, setName] = useState(user.displayName ?? "");
  const [msg, setMsg] = useState<DictKey | null>(null);
  const [busy, setBusy] = useState(false);
  const verified = user.emailVerified || user.providerData.some((p) => p.providerId === "google.com");

  async function run(fn: () => Promise<unknown>, ok: DictKey | null) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg(ok);
    } catch (e) {
      setMsg(authMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      {!verified && (
        <div className="rounded-3xl border-2 border-sun/60 bg-sun/10 p-5 text-sm">
          <p className="font-semibold"><span aria-hidden>📬 </span><T k="acc.verifyT" /></p>
          <p className="mt-1 text-muted"><T k="acc.verifyB1" /> <bdi dir="ltr">{user.email}</bdi>. <T k="acc.verifyB2" /></p>
          <div className="mt-3 flex gap-2">
            <button className="btn-sm" disabled={busy} onClick={() => run(() => sendEmailVerification(user), "acc.resent")}><T k="acc.resend" /></button>
            <button className="btn-sm" disabled={busy} onClick={() => run(async () => { await user.reload(); if (!auth().currentUser?.emailVerified) throw Object.assign(new Error(), { code: "unverified" }); location.reload(); }, null)}><T k="acc.iVerified" /></button>
          </div>
        </div>
      )}
      <div className="rounded-3xl border-2 border-line bg-surface p-6">
        <p className="text-lg font-bold"><span aria-hidden>🙂 </span><T k="acc.profile" /></p>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            const n = name.trim().slice(0, 80);
            run(async () => {
              await updateProfile(user, { displayName: n });
              await ensureUserDoc(user, n);
              await setDoc(doc(db(), "users", user.uid), { displayName: n, updatedAt: serverTimestamp() }, { merge: true });
            }, "acc.saved");
          }}
        >
          <label className="grid gap-1.5 text-sm">
            <span className="font-semibold"><T k="acc.displayName" /></span>
            <input className="input" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <button className="btn-primary" disabled={busy}><T k="acc.save" /></button>
        </form>
        <p className="mt-4 text-sm text-muted"><T k="form.email" />: <bdi dir="ltr">{user.email}</bdi> · <T k={verified ? "acc.verified" : "acc.unverifiedS"} /></p>
        {msg && <p className="mt-3 text-sm" role="status"><T k={msg} /></p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/library" className="bn-card rounded-3xl border-2 border-sky/40 bg-sky/10 p-6">
          <p className="text-xl font-bold"><span aria-hidden>📚 </span><T k="ui.library" /></p>
          <p className="mt-1 text-sm text-muted"><T k="acc.libBody" /></p>
        </Link>
        <Link href="/privacy" className="bn-card rounded-3xl border-2 border-mint/40 bg-mint/10 p-6">
          <p className="text-xl font-bold"><span aria-hidden>🔒 </span><T k="acc.data" /></p>
          <p className="mt-1 text-sm text-muted"><T k="acc.dataBody" /></p>
        </Link>
      </div>
      <button className="btn-ghost justify-self-start" onClick={() => signOut(auth())}><T k="acc.signout" /></button>
    </div>
  );
}

function Note({ title, children }: { title: DictKey; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl border-2 border-dashed border-coral/50 bg-surface p-8 text-center">
      <p aria-hidden className="text-4xl">🔐</p>
      <p className="mt-2 text-2xl font-bold"><T k={title} /></p>
      <p className="mt-2 text-muted">{children}</p>
    </div>
  );
}
