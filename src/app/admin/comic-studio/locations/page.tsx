"use client";

import { useState } from "react";
import { addDoc, collection, doc, orderBy, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useStudio } from "@/components/studio/auth";
import { Card, Empty, ErrorNote, Field, PageHead, Pill, useAction, useCollection } from "@/components/studio/ui";
import { LOCATION_PROPOSALS } from "@/lib/comics/canon";
import { hasAny } from "@/lib/comics/workflow";

type Loc = { name: string; description?: string; palette?: string; lighting?: string; cameraAngles?: string; details?: string; status: "proposed" | "approved" | "archived"; fictional: boolean };

const empty = { name: "", description: "", palette: "", lighting: "", cameraAngles: "", details: "" };

export default function Locations() {
  const { user, claims } = useStudio();
  const canEdit = hasAny(claims, ["comicDirector", "characterDesigner", "illustrator"]);
  const canApprove = hasAny(claims, ["comicDirector"]);
  const [rows, error] = useCollection<Loc>("comicLocations", orderBy("name"));
  const act = useAction();
  const [f, setF] = useState(empty);
  const missing = LOCATION_PROPOSALS.filter((n) => !rows?.some((r) => r.name === n));

  return (
    <div className="space-y-8">
      <PageHead eyebrow="BENABI Story World" title="Perpustakaan Lokasi" lead="Lokasi fiksyen atau yang diluluskan sahaja. Jangan sekali-kali gunakan alamat rumah, sekolah sebenar anak-anak atau lokasi peribadi keluarga.">
        {canEdit && missing.length > 0 && rows !== null && (
          <button
            className="btn-sm"
            disabled={act.busy}
            onClick={() =>
              act.run(async () => {
                const b = writeBatch(db());
                missing.forEach((name) => b.set(doc(collection(db(), "comicLocations")), { name, status: "proposed", fictional: true, createdBy: user.uid, createdAt: serverTimestamp() }));
                await b.commit();
              })
            }
          >
            Tambah {missing.length} lokasi cadangan
          </button>
        )}
      </PageHead>
      <ErrorNote error={error || act.error} />

      {canEdit && (
        <Card>
          <h2 className="font-serif text-2xl">Lokasi baharu</h2>
          <form
            className="mt-5 grid gap-4 sm:grid-cols-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await act.run(() => addDoc(collection(db(), "comicLocations"), { ...f, status: "proposed", fictional: true, createdBy: user.uid, createdAt: serverTimestamp() }))) setF(empty);
            }}
          >
            {(
              [
                ["name", "Nama"],
                ["description", "Penerangan"],
                ["palette", "Palet warna"],
                ["lighting", "Rujukan pencahayaan"],
                ["cameraAngles", "Sudut kamera"],
                ["details", "Butiran persekitaran"],
              ] as const
            ).map(([k, label]) => (
              <Field key={k} label={label}>
                <input required={k === "name"} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
              </Field>
            ))}
            <div><button className="btn-primary" disabled={act.busy}>Tambah lokasi</button></div>
          </form>
        </Card>
      )}

      {rows?.length === 0 && <Empty>Belum ada lokasi.</Empty>}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows?.map((l) => (
          <li key={l.id}>
            <Card className="h-full">
              <div className="flex items-start justify-between gap-2">
                <p className="font-serif text-xl">{l.name}</p>
                <Pill tone={l.status === "approved" ? "ok" : "warn"}>{l.status}</Pill>
              </div>
              {l.description && <p className="mt-2 text-sm text-muted">{l.description}</p>}
              <p className="mt-2 text-xs text-muted">{[l.palette, l.lighting, l.cameraAngles].filter(Boolean).join(" · ")}</p>
              {canApprove && l.status !== "approved" && (
                <button className="btn-sm mt-4" disabled={act.busy} onClick={() => act.run(() => updateDoc(doc(db(), "comicLocations", l.id), { status: "approved", approvedBy: user.uid }))}>
                  Luluskan
                </button>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
