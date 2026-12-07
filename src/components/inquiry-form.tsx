"use client";

import Link from "next/link";
import { useState } from "react";
import type { DictKey } from "@/lib/i18n";
import { INQUIRY_TYPES, type InquiryType } from "@/lib/cms/model";
import { T } from "./i18n";
import { useT } from "./lang-client";

/** Server field name → DICT label key (consent is shown by highlighting the checkbox). */
const FIELD_KEYS: Record<string, DictKey> = {
  type: "form.type", name: "form.name", email: "form.email", phone: "form.phone", subject: "form.subject",
  message: "form.message", organisation: "form.org", position: "form.position",
};

export function InquiryForm({ defaultType = "research" }: { defaultType?: InquiryType }) {
  const tr = useT();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<"form.error" | "form.offline" | null>(null);
  const [bad, setBad] = useState<string[]>([]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = { ...Object.fromEntries(fd), consent: fd.get("consent") === "on" };
    setState("busy");
    setError(null);
    setBad([]);
    try {
      const r = await fetch("/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError("form.error");
        setBad(j.fields ?? []);
        setState("idle");
        return;
      }
      setState("done");
    } catch {
      setError("form.offline");
      setState("idle");
    }
  }

  if (state === "done")
    return (
      <div className="rounded-3xl border-2 border-mint/50 bg-surface p-10 text-center" role="status">
        <p aria-hidden className="text-5xl">🎉</p>
        <p className="mt-3 text-3xl font-bold"><T k="form.thanks" /></p>
        <p className="mt-3 text-muted"><T k="form.thanksBody" /></p>
      </div>
    );

  const cls = (k: string) => `input !rounded-xl ${bad.includes(k) ? "!border-red-500" : ""}`;
  const badLabels = bad.filter((b) => FIELD_KEYS[b]).map((b) => tr(FIELD_KEYS[b]));
  return (
    <form onSubmit={submit} className="grid gap-5 rounded-3xl border-2 border-line bg-surface p-6 shadow-sm sm:grid-cols-2 sm:p-10" noValidate>
      <label className="grid gap-1.5 text-sm sm:col-span-2">
        <span className="font-semibold"><T k="form.type" /></span>
        <select name="type" defaultValue={defaultType} className={cls("type")}>
          {Object.keys(INQUIRY_TYPES).map((k) => <option key={k} value={k}>{tr(`inq.${k}` as DictKey)}</option>)}
        </select>
      </label>
      <L k="form.name" req><input name="name" required minLength={2} maxLength={120} autoComplete="name" className={cls("name")} /></L>
      <L k="form.email" req><input name="email" type="email" dir="ltr" required maxLength={254} autoComplete="email" className={cls("email")} /></L>
      <L k="form.org"><input name="organisation" maxLength={160} autoComplete="organization" className={cls("organisation")} /></L>
      <L k="form.position"><input name="position" maxLength={120} autoComplete="organization-title" className={cls("position")} /></L>
      <L k="form.phone"><input name="phone" type="tel" dir="ltr" maxLength={30} autoComplete="tel" className={cls("phone")} /></L>
      <L k="form.subject" req><input name="subject" required minLength={4} maxLength={160} className={cls("subject")} /></L>
      <label className="grid gap-1.5 text-sm sm:col-span-2">
        <span className="font-semibold"><T k="form.message" /> *</span>
        <textarea name="message" required minLength={20} maxLength={5000} rows={7} className={cls("message")} placeholder={tr("form.placeholder")} />
      </label>
      {/* Honeypot — hidden from people, filled by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className={`flex items-start gap-3 text-sm sm:col-span-2 ${bad.includes("consent") ? "text-red-700 dark:text-red-300" : "text-muted"}`}>
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>
          <T k="form.consent1" />{" "}
          <Link href="/privacy" className="underline"><T k="form.privacy" /></Link><T k="form.consent2" />
        </span>
      </label>
      {error && (
        <p className="text-sm text-red-700 sm:col-span-2 dark:text-red-300" role="alert">
          <T k={error} />
          {badLabels.length > 0 && <> (<T k="form.fields" />: {badLabels.join(", ")})</>}
        </p>
      )}
      <div className="sm:col-span-2">
        <button className="btn-primary" disabled={state === "busy"}>
          <span aria-hidden>🚀</span> {state === "busy" ? <T k="form.sending" /> : <T k="form.submit" />}
        </button>
      </div>
    </form>
  );
}

function L({ k, req, children }: { k: DictKey; req?: boolean; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-semibold"><T k={k} />{req && " *"}</span>
      {children}
    </label>
  );
}
