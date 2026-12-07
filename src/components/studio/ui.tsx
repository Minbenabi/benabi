"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, type QueryConstraint, type DocumentData } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

/** Live Firestore collection subscription. Returns [rows, error]. */
export function useCollection<T = DocumentData>(path: string, ...constraints: QueryConstraint[]) {
  const [rows, setRows] = useState<(T & { id: string })[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const key = path + constraints.map((c) => JSON.stringify(c)).join();
  useEffect(() => {
    const q = query(collection(db(), path), ...constraints);
    return onSnapshot(
      q,
      (s) => setRows(s.docs.map((d) => ({ id: d.id, ...(d.data() as T) }))),
      (e) => setError(e.message),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return [rows, error] as const;
}

export function PageHead({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 font-serif text-4xl">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-muted">{lead}</p>}
      </div>
      {children}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-surface p-6 ${className}`}>{children}</div>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Pill({ tone = "neutral", children }: { tone?: "neutral" | "ok" | "warn" | "bad"; children: React.ReactNode }) {
  const t = {
    neutral: "border-line text-muted",
    ok: "border-emerald-600/40 text-emerald-700 dark:text-emerald-300",
    warn: "border-amber-500/50 text-amber-700 dark:text-amber-300",
    bad: "border-red-500/50 text-red-700 dark:text-red-300",
  }[tone];
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold tracking-wide ${t}`}>{children}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">{children}</p>;
}

export function ErrorNote({ error }: { error: string | null }) {
  if (!error) return null;
  return <p className="rounded-xl border border-red-500/40 p-3 text-sm text-red-700 dark:text-red-300">Ralat: {error}</p>;
}

/** Runs an async action with busy + error state. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}
