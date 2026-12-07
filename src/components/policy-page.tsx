import Link from "next/link";
import type { Policy } from "@/lib/policies";

/** Renders a policy document. All policies are DRAFTS until reviewed by a lawyer (see banner). */
export function PolicyPage({ policy }: { policy: Policy }) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
      <p className="eyebrow">Polisi</p>
      <h1 className="mt-4 font-serif text-5xl font-medium">{policy.title}</h1>
      <div className="mt-8 rounded-2xl border border-amber-500/50 p-5 text-sm" role="note">
        <p className="font-medium">Draf — belum berkuat kuasa</p>
        <p className="mt-1 text-muted">
          Dokumen ini ialah draf awal dan sedang menunggu semakan undang-undang. Tarikh berkuat kuasa dan butiran entiti berdaftar akan
          dinyatakan sebelum pelancaran rasmi. Versi: {policy.version}.
        </p>
      </div>
      {policy.intro && <p className="mt-10 text-lg leading-relaxed text-muted">{policy.intro}</p>}
      <div className="mt-6">
        {policy.sections.map((s, i) => (
          <section key={s.h} className="mt-10">
            <h2 className="font-serif text-2xl">{i + 1}. {s.h}</h2>
            {s.p?.map((t) => <p key={t} className="mt-3 leading-relaxed">{t}</p>)}
            {s.ul && <ul className="mt-3 list-disc space-y-1.5 pl-6 leading-relaxed">{s.ul.map((t) => <li key={t}>{t}</li>)}</ul>}
          </section>
        ))}
      </div>
      <p className="mt-14 border-t border-line pt-6 text-sm text-muted">
        Pertanyaan berkaitan polisi ini: <Link href="/contact" className="underline">hubungi kami</Link>.
      </p>
    </article>
  );
}
