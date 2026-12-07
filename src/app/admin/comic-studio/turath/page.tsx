"use client";

import { useState } from "react";
import { addDoc, arrayUnion, collection, doc, orderBy, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useStudio } from "@/components/studio/auth";
import { Card, Empty, ErrorNote, Field, PageHead, Pill, useAction, useCollection } from "@/components/studio/ui";
import { TURATH_SOURCE_PROPOSALS } from "@/lib/comics/canon";
import { canCompleteTurathStep, isComicStaff, TURATH_STEP_ROLES, TURATH_STEPS, ROLE_LABELS, type StepStatus } from "@/lib/comics/workflow";

type Adaptation = {
  kitab: string;
  author: string;
  edition: string;
  chapter: string;
  pages: string;
  sourceStatus: "requires_scholarly_review" | "verified";
  copyrightStatus: "unknown" | "public_domain_text" | "licensed" | "permission_required";
  steps: StepStatus[];
  log?: { step: number; status: StepStatus; by: string; note?: string; at: string }[];
};

const STATUS_TONE: Record<StepStatus, "neutral" | "warn" | "bad" | "ok"> = { not_started: "neutral", in_progress: "warn", needs_revision: "bad", done: "ok" };

export default function Turath() {
  const { user, claims } = useStudio();
  const [rows, error] = useCollection<Adaptation>("turathAdaptations", orderBy("createdAt", "desc"));
  const act = useAction();
  const [f, setF] = useState({ kitab: TURATH_SOURCE_PROPOSALS[0].title as string, author: TURATH_SOURCE_PROPOSALS[0].author as string, edition: "", chapter: "", pages: "" });
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <PageHead
        eyebrow="Turath Adaptation Workflow"
        title="Adaptasi Kitab Turath"
        lead="24 langkah daripada muat naik kitab hingga penerbitan. Setiap langkah mempunyai status, rekod penyemak dan sejarah. Sumber yang belum disahkan ditanda Memerlukan Semakan Ilmiah."
      />
      <ErrorNote error={error || act.error} />

      {isComicStaff(claims) && (
        <Card>
          <h2 className="font-serif text-2xl">Mulakan adaptasi</h2>
          <form
            className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              act.run(() =>
                addDoc(collection(db(), "turathAdaptations"), {
                  ...f,
                  sourceStatus: "requires_scholarly_review",
                  copyrightStatus: "unknown",
                  steps: TURATH_STEPS.map(() => "not_started"),
                  log: [],
                  createdBy: user.uid,
                  createdAt: serverTimestamp(),
                }),
              );
            }}
          >
            <Field label="Kitab">
              <select
                className="input"
                value={f.kitab}
                onChange={(e) => {
                  const s = TURATH_SOURCE_PROPOSALS.find((x) => x.title === e.target.value);
                  setF({ ...f, kitab: e.target.value, author: s?.author ?? f.author });
                }}
              >
                {TURATH_SOURCE_PROPOSALS.map((s) => <option key={s.title}>{s.title}</option>)}
              </select>
            </Field>
            <Field label="Pengarang"><input className="input" value={f.author} onChange={(e) => setF({ ...f, author: e.target.value })} /></Field>
            <Field label="Edisi / penerbit" hint="Edisi moden mungkin dilindungi hak cipta."><input className="input" value={f.edition} onChange={(e) => setF({ ...f, edition: e.target.value })} /></Field>
            <Field label="Bab"><input className="input" value={f.chapter} onChange={(e) => setF({ ...f, chapter: e.target.value })} /></Field>
            <Field label="Halaman"><input className="input" value={f.pages} onChange={(e) => setF({ ...f, pages: e.target.value })} /></Field>
            <div className="flex items-end"><button className="btn-primary" disabled={act.busy}>Cipta</button></div>
          </form>
        </Card>
      )}

      {rows?.length === 0 && <Empty>Belum ada adaptasi.</Empty>}
      <ul className="space-y-4">
        {rows?.map((a) => {
          const done = a.steps.filter((s) => s === "done").length;
          return (
            <li key={a.id}>
              <Card>
                <button className="flex w-full flex-wrap items-center justify-between gap-3 text-left" onClick={() => setOpen(open === a.id ? null : a.id)}>
                  <div>
                    <p className="font-serif text-2xl">{a.kitab}</p>
                    <p className="text-sm text-muted">{a.author}{a.chapter ? ` · ${a.chapter}` : ""}{a.pages ? ` · hlm. ${a.pages}` : ""}{a.edition ? ` · ${a.edition}` : ""}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {a.sourceStatus !== "verified" && <Pill tone="warn">Memerlukan Semakan Ilmiah</Pill>}
                    <Pill>{done}/24</Pill>
                  </div>
                </button>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-bg"><div className="h-full bg-gold" style={{ width: `${(done / 24) * 100}%` }} /></div>
                {open === a.id && <Steps a={a} uid={user.uid} act={act} />}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Steps({ a, uid, act }: { a: Adaptation & { id: string }; uid: string; act: ReturnType<typeof useAction> }) {
  const { claims } = useStudio();
  const [note, setNote] = useState("");

  async function setStep(i: number, status: StepStatus) {
    await act.run(async () => {
      if (status === "done") {
        const r = canCompleteTurathStep(i, a.steps, claims);
        if (!r.ok) throw new Error(r.reasons.join(" "));
      }
      const steps = [...a.steps];
      steps[i] = status;
      // Downstream steps reopen when an earlier step needs revision.
      if (status === "needs_revision") for (let j = i + 1; j < steps.length; j++) if (steps[j] === "done") steps[j] = "in_progress";
      await updateDoc(doc(db(), "turathAdaptations", a.id), {
        steps,
        ...(i === 4 && status === "done" ? { sourceStatus: "verified" } : {}),
        ...(i === 4 && status !== "done" ? { sourceStatus: "requires_scholarly_review" } : {}),
        log: arrayUnion({ step: i, status, by: uid, note: note || null, at: new Date().toISOString() }),
        updatedAt: serverTimestamp(),
      });
      setNote("");
    });
  }

  return (
    <div className="mt-6 space-y-4">
      <input className="input" placeholder="Nota semakan untuk tindakan seterusnya (pilihan)" value={note} onChange={(e) => setNote(e.target.value)} />
      <ol className="divide-y divide-line rounded-xl border border-line">
        {TURATH_STEPS.map((label, i) => {
          const roles = TURATH_STEP_ROLES[i];
          const s = a.steps[i];
          return (
            <li key={i} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
              <span className="w-6 text-muted">{i + 1}</span>
              <span className="min-w-48 flex-1">{label}{roles && <span className="ml-2 text-xs text-muted">({roles.map((r) => ROLE_LABELS[r]).join(" / ")})</span>}</span>
              <Pill tone={STATUS_TONE[s]}>{s.replace("_", " ")}</Pill>
              <div className="flex gap-1">
                <button className="btn-sm" disabled={act.busy || s === "in_progress"} onClick={() => setStep(i, "in_progress")}>Mula</button>
                <button className="btn-sm" disabled={act.busy || s === "done"} onClick={() => setStep(i, "done")}>Selesai</button>
                <button className="btn-sm" disabled={act.busy || s === "not_started"} onClick={() => setStep(i, "needs_revision")}>Semak semula</button>
              </div>
            </li>
          );
        })}
      </ol>
      {!!a.log?.length && (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted">Sejarah semakan ({a.log.length})</summary>
          <ul className="mt-2 space-y-1">
            {[...a.log].reverse().map((l, n) => (
              <li key={n} className="text-muted">{new Date(l.at).toLocaleString("ms-MY")} — langkah {l.step + 1} → {l.status}{l.note ? ` · “${l.note}”` : ""}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
