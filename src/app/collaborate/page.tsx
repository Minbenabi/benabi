import type { Metadata } from "next";
import { T } from "@/components/i18n";
import { InquiryForm } from "@/components/inquiry-form";
import { PageHero, heroBg } from "@/components/page-hero";
import type { DictKey } from "@/lib/i18n";
import { INQUIRY_TYPES } from "@/lib/cms/model";

export const metadata: Metadata = {
  title: "Peluang Kerjasama",
  description: "Pelantikan akademik, kolaborasi penyelidikan, geran, perundingan, ceramah dan penajaan bersama BENABI.",
};

const AREAS = [
  { n: 1, emoji: "🎓", tone: "bg-sky/15 border-sky/40" },
  { n: 2, emoji: "💡", tone: "bg-sun/20 border-sun/50" },
  { n: 3, emoji: "🎤", tone: "bg-mint/15 border-mint/40" },
  { n: 4, emoji: "📚", tone: "bg-grape/10 border-grape/30" },
] as const;

export default function Page() {
  return (
    <section data-i18n style={heroBg}>
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-20">
        <PageHero eyebrow="nav.collaborate" emoji="🤝" title="collab.pageTitle" lead="collab.lead" art="research" />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2">
          {AREAS.map(({ n, emoji, tone }) => (
            <li key={n} className={`bn-card rounded-3xl border-2 p-7 ${tone}`}>
              <span aria-hidden className="text-4xl">{emoji}</span>
              <p className="mt-3 text-2xl font-bold"><T k={`collab.a${n}` as DictKey} /></p>
              <p className="mt-2 text-muted"><T k={`collab.a${n}d` as DictKey} /></p>
            </li>
          ))}
        </ul>
        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-3xl font-bold"><span aria-hidden>✉️ </span><T k="form.submit" /></h2>
            <p className="mt-3 text-muted"><T k="collab.applyLead" /></p>
            <ul className="mt-4 flex flex-wrap gap-2 text-sm">
              {Object.keys(INQUIRY_TYPES).map((k) => (
                <li key={k} className="rounded-full border border-line bg-surface px-3 py-1"><T k={`inq.${k}` as DictKey} /></li>
              ))}
            </ul>
          </div>
          <InquiryForm />
        </div>
      </div>
    </section>
  );
}
