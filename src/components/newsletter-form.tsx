"use client";

import { useState } from "react";

type State = { kind: "idle" | "loading" | "ok" | "error"; msg?: string };

export function NewsletterForm() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: fd.get("email"),
          name: fd.get("name"),
          consent: fd.get("consent") === "on",
          website: fd.get("website"), // honeypot
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Permintaan gagal. Sila cuba lagi.");
      setState({ kind: "ok", msg: "Terima kasih. Sila semak e-mel anda untuk pengesahan langganan." });
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setState({ kind: "error", msg: (err as Error).message });
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 grid gap-3 sm:grid-cols-[1fr_1.3fr_auto]">
      <input name="name" placeholder="Nama" autoComplete="name" className="field" />
      <input name="email" type="email" required placeholder="Alamat e-mel" autoComplete="email" className="field" />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button disabled={state.kind === "loading"} className="btn-primary justify-center !bg-gold !text-navy hover:!bg-[#e6cf98] disabled:opacity-60">
        {state.kind === "loading" ? "Menghantar…" : "Langgan"}
      </button>
      <label className="flex items-start gap-3 text-left text-sm text-ivory/70 sm:col-span-3">
        <input type="checkbox" name="consent" required className="mt-1 accent-[#D9BC7C]" />
        <span>
          Saya bersetuju menerima buletin BENABI melalui e-mel dan faham saya boleh berhenti melanggan pada bila-bila masa.
          Rujuk <a href="/privacy" className="underline decoration-gold/50 underline-offset-4">Notis Privasi</a>.
        </span>
      </label>
      {state.msg && (
        <p role="status" className={`text-sm sm:col-span-3 ${state.kind === "ok" ? "text-gold" : "text-red-300"}`}>
          {state.msg}
        </p>
      )}
    </form>
  );
}
