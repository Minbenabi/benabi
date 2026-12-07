"use client";

import { useMemo, useState } from "react";
import { StatusBadge } from "@/components/brand";
import { T } from "@/components/i18n";
import { useT } from "@/components/lang-client";
import type { DictKey } from "@/lib/i18n";
import { apaCitation, RESEARCH_STATUSES, type ResearchItem, type ResearchStatus } from "@/lib/cms/model";

const statusKey = (s: ResearchStatus) => `rs.${s}` as DictKey;

export function ResearchExplorer({ items }: { items: (ResearchItem & { id: string })[] }) {
  const tr = useT();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<ResearchStatus | "">("");
  const [category, setCategory] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [manual, setManual] = useState<string | null>(null); // clipboard unavailable → show text to copy by hand
  const categories = useMemo(() => [...new Set(items.map((i) => i.category).filter(Boolean))], [items]);

  const needle = q.trim().toLowerCase();
  const shown = items.filter(
    (r) =>
      (!status || r.status === status) &&
      (!category || r.category === category) &&
      (!needle || [r.title, r.abstract, r.venue, ...r.keywords, ...r.authors].join(" ").toLowerCase().includes(needle)),
  );

  async function copy(r: ResearchItem & { id: string }) {
    try {
      await navigator.clipboard.writeText(apaCitation(r));
    } catch {
      setManual(r.id);
      return;
    }
    setManual(null);
    setCopied(r.id);
    setTimeout(() => setCopied((c) => (c === r.id ? null : c)), 2000);
  }

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input type="search" className="input" placeholder={tr("rx.search")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={tr("rx.searchLabel")} />
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value as ResearchStatus | "")} aria-label={tr("rx.status")}>
          <option value="">{tr("rx.allStatus")}</option>
          {RESEARCH_STATUSES.map((s) => <option key={s} value={s}>{tr(statusKey(s))}</option>)}
        </select>
        <select className="input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label={tr("rx.category")}>
          <option value="">{tr("rx.allCat")}</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <p className="mt-4 text-sm text-muted" aria-live="polite"><bdi>{shown.length}</bdi> <T k="rx.of" /> <bdi>{items.length}</bdi> <T k="rx.records" /></p>

      <ul className="mt-6 space-y-5">
        {shown.map((r) => (
          <li key={r.id} className="bn-card rounded-3xl border-2 border-line bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={<T k={statusKey(r.status)} />} />
              <span className="text-xs text-muted">{[r.category, r.year].filter(Boolean).join(" · ")}</span>
            </div>
            <h3 lang="ms" dir="auto" className="mt-3 text-2xl leading-snug font-bold">{r.title}</h3>
            <p lang="ms" dir="auto" className="mt-2 text-sm text-muted">{r.authors.join(", ")}{r.venue ? ` — ${r.venue}` : ""}</p>
            {r.keywords.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {r.keywords.map((k) => <li key={k} className="rounded-full bg-bg px-2.5 py-0.5 text-xs text-muted">{k}</li>)}
              </ul>
            )}
            {r.abstract && open === r.id && <p lang="ms" dir="auto" className="mt-4 leading-relaxed whitespace-pre-line">{r.abstract}</p>}
            {manual === r.id && (
              <textarea
                readOnly
                rows={3}
                className="input mt-4 text-sm"
                aria-label={tr("rx.citeManual")}
                value={apaCitation(r)}
                ref={(el) => el?.select()}
              />
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              {r.abstract && <button className="btn-sm" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>{open === r.id ? <T k="rx.closeAbs" /> : <T k="rx.abs" />}</button>}
              <button className="btn-sm" onClick={() => copy(r)}>{copied === r.id ? <>✓ <T k="rx.copied" /></> : <>📋 <T k="rx.copy" /></>}</button>
              {r.doi && <a className="btn-sm" href={`https://doi.org/${r.doi}`} target="_blank" rel="noopener">DOI</a>}
              {!r.doi && r.url && <a className="btn-sm" href={r.url} target="_blank" rel="noopener"><T k="rx.link" /></a>}
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-8 rounded-3xl border-2 border-dashed border-coral/50 p-8 text-center text-muted">🔍 <T k="rx.none" /></p>}
    </div>
  );
}
