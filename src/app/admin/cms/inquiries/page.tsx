"use client";

import { useState } from "react";
import { doc, orderBy, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Card, Empty, ErrorNote, PageHead, Pill, useAction, useCollection } from "@/components/studio/ui";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS, INQUIRY_TYPES, type InquiryType } from "@/lib/cms/model";
import { useCms } from "../shell";

type Inquiry = {
  type: InquiryType; name: string; organisation: string; position: string; email: string; phone: string;
  subject: string; message: string; status: (typeof INQUIRY_STATUSES)[number]; adminNote?: string; createdAt?: { toDate(): Date };
};

export default function Inquiries() {
  const { admin, user } = useCms();
  const [filter, setFilter] = useState<"all" | Inquiry["status"]>("new");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const act = useAction();
  if (!admin) return <p className="text-muted">Hanya pengasas atau admin boleh melihat pertanyaan.</p>;
  return <List filter={filter} setFilter={setFilter} notes={notes} setNotes={setNotes} act={act} uid={user.uid} />;
}

function List({ filter, setFilter, notes, setNotes, act, uid }: {
  filter: "all" | Inquiry["status"]; setFilter: (f: "all" | Inquiry["status"]) => void;
  notes: Record<string, string>; setNotes: (n: Record<string, string>) => void;
  act: ReturnType<typeof useAction>; uid: string;
}) {
  const [rows, error] = useCollection<Inquiry>("inquiries", orderBy("createdAt", "desc"));
  const shown = rows?.filter((r) => filter === "all" || r.status === filter);
  const move = (id: string, status: Inquiry["status"], adminNote?: string) =>
    act.run(() => updateDoc(doc(db(), "inquiries", id), { status, ...(adminNote !== undefined && { adminNote }), updatedAt: serverTimestamp(), updatedBy: uid }));

  return (
    <div className="space-y-8">
      <PageHead eyebrow="Kerjasama" title="Pertanyaan kerjasama" lead="Dihantar melalui borang /collaborate. Kandungan asal tidak boleh diubah; hanya status dan nota dalaman.">
        <div className="flex gap-1.5">
          {(["new", "in_progress", "closed", "all"] as const).map((s) => (
            <button key={s} className={`btn-sm ${filter === s ? "!border-gold" : ""}`} onClick={() => setFilter(s)}>
              {s === "all" ? "Semua" : INQUIRY_STATUS_LABELS[s]} ({rows?.filter((r) => s === "all" || r.status === s).length ?? "–"})
            </button>
          ))}
        </div>
      </PageHead>
      <ErrorNote error={error || act.error} />
      {shown?.length === 0 && <Empty>Tiada pertanyaan dalam kategori ini.</Empty>}
      <ul className="space-y-4">
        {shown?.map((q) => (
          <li key={q.id}>
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs tracking-wide text-muted uppercase">{INQUIRY_TYPES[q.type] ?? q.type}</p>
                  <p className="mt-1 font-serif text-2xl">{q.subject}</p>
                  <p className="mt-1 text-sm text-muted">
                    {q.name}{q.position ? `, ${q.position}` : ""}{q.organisation ? ` — ${q.organisation}` : ""} · {q.createdAt?.toDate().toLocaleString("ms-MY")}
                  </p>
                </div>
                <Pill tone={q.status === "new" ? "warn" : q.status === "closed" ? "ok" : "neutral"}>{INQUIRY_STATUS_LABELS[q.status]}</Pill>
              </div>
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-line">{q.message}</p>
              <p className="mt-4 text-sm">
                <a className="underline" href={`mailto:${q.email}?subject=${encodeURIComponent("Re: " + q.subject)}`}>{q.email}</a>
                {q.phone && <> · {q.phone}</>}
              </p>
              <div className="mt-5 grid gap-3 border-t border-line pt-4">
                <textarea rows={2} className="input text-sm" placeholder="Nota dalaman (tidak dihantar kepada pengirim)" value={notes[q.id] ?? q.adminNote ?? ""} onChange={(e) => setNotes({ ...notes, [q.id]: e.target.value })} />
                <div className="flex flex-wrap gap-2">
                  {INQUIRY_STATUSES.filter((s) => s !== q.status).map((s) => (
                    <button key={s} className="btn-sm" disabled={act.busy} onClick={() => move(q.id, s, notes[q.id])}>→ {INQUIRY_STATUS_LABELS[s]}</button>
                  ))}
                  {notes[q.id] !== undefined && notes[q.id] !== (q.adminNote ?? "") && (
                    <button className="btn-sm" disabled={act.busy} onClick={() => move(q.id, q.status, notes[q.id])}>Simpan nota</button>
                  )}
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
