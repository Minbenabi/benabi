import Link from "next/link";
import { GeometricPattern, StatusBadge } from "./brand";
import { FounderPortrait } from "./founder-portrait";
import { T } from "./i18n";
import type { DictKey } from "@/lib/i18n";
import { getProfile, listResearch } from "@/lib/cms/data";
import { isEmail, isSafeUrl, type ExperienceItem } from "@/lib/cms/model";

const TXT = {
  ms: {
    eyebrow: "Profil Akademik", cv: "Muat Turun CV (PDF)", collab: "Peluang Kerjasama", bio: "Biografi",
    academic: "Kelayakan Akademik", professional: "Jawatan & Peranan Profesional", teaching: "Pengalaman Mengajar",
    leadership: "Kepimpinan & Khidmat Masyarakat", awards: "Anugerah", research: "Penyelidikan", allResearch: "Lihat Hab Penyelidikan",
    links: "Pautan Profesional", other: "English version", otherHref: "/academic-profile",
    ctaTitle: "Berminat untuk bekerjasama?", ctaBody: "Pelantikan akademik, kolaborasi penyelidikan, geran, perundingan dan jemputan ceramah.",
  },
  en: {
    eyebrow: "Academic Profile", cv: "Download CV (PDF)", collab: "Collaboration", bio: "Biography",
    academic: "Academic Qualifications", professional: "Professional Roles", teaching: "Teaching Experience",
    leadership: "Leadership & Community Service", awards: "Awards", research: "Research", allResearch: "Visit the Research Hub",
    links: "Professional Profiles", other: "Versi Bahasa Melayu", otherHref: "/portfolio",
    ctaTitle: "Interested in collaborating?", ctaBody: "Academic appointments, research collaboration, grants, consultancy and speaking invitations.",
  },
} as const;

const STATUS_EN: Record<string, string> = { proposed: "Proposed", ongoing: "Ongoing", completed: "Completed", submitted: "Submitted", accepted: "Accepted", published: "Published" };

/** Malay page (/portfolio) uses the site-wide 4-language headings; /academic-profile stays English. */
const I18N: Partial<Record<keyof (typeof TXT)["ms"], DictKey>> = {
  eyebrow: "pf.eyebrow", cv: "pf.cv", collab: "pf.collab", bio: "pf.bio", academic: "pf.academic", professional: "pf.professional",
  teaching: "pf.teaching", leadership: "pf.leadership", awards: "pf.awards", research: "nav.research", allResearch: "pf.allResearch",
  ctaTitle: "pf.ctaTitle", ctaBody: "pf.ctaBody",
};

export async function ProfileView({ lang }: { lang: "ms" | "en" }) {
  const t = TXT[lang];
  const h = (k: keyof (typeof TXT)["ms"]): React.ReactNode => {
    const key = I18N[k];
    return lang === "ms" && key ? <T k={key} /> : t[k];
  };
  const [{ profile: p }, { items }] = await Promise.all([getProfile(), listResearch()]);
  const bio = (lang === "en" ? p.bioEn : p.bioMs).split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const links = [
    ["LinkedIn", p.links.linkedin],
    ["ORCID", p.links.orcid],
    ["ResearchGate", p.links.researchgate],
    ["Google Scholar", p.links.scholar],
  ].filter(([, u]) => u && isSafeUrl(u));
  const email = p.links.email && isEmail(p.links.email) ? p.links.email : "";
  const sections = [
    p.academic.length && ["academic", h("academic")],
    p.professional.length && ["professional", h("professional")],
    p.teaching.length && ["teaching", h("teaching")],
    p.leadership.length && ["leadership", h("leadership")],
    p.awards.length && ["awards", h("awards")],
    items.length && ["research", h("research")],
  ].filter(Boolean) as [string, React.ReactNode][];

  return (
    <div lang={lang} {...(lang === "ms" ? { "data-i18n": "" } : {})}>
      <section className="relative overflow-hidden border-b border-line">
        <GeometricPattern id={`geo-profile-${lang}`} className="text-emerald-deep opacity-[0.04] dark:text-gold" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-flex rounded-full bg-sun px-4 py-1 text-sm font-semibold text-ink">{h("eyebrow")}</p>
            <h1 dir="auto" className="mt-5 font-serif text-5xl leading-[1.05] font-medium text-balance sm:text-6xl">{p.name}</h1>
            <p dir="auto" className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{lang === "en" ? p.positioning : p.focusMs}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              {p.cvUrl && <a href={p.cvUrl} target="_blank" rel="noopener" className="btn-primary">{h("cv")}</a>}
              <Link href="/collaborate" className="btn-ghost">🤝 {h("collab")}</Link>
            </div>
            {(links.length > 0 || email) && (
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label={t.links}>
                {links.map(([label, url]) => (
                  <li key={label}><a href={url} target="_blank" rel="noopener me" className="underline decoration-gold underline-offset-4 hover:text-gold-deep">{label}</a></li>
                ))}
                {email && <li><a href={`mailto:${email}`} className="underline decoration-gold underline-offset-4">{email}</a></li>}
              </ul>
            )}
            <p className="mt-8 text-xs text-muted"><Link href={t.otherHref} className="underline">{t.other}</Link></p>
          </div>
          <div className="lg:col-span-5">
            <FounderPortrait name={p.name} photoUrl={p.photoUrl} caption="" id={`geo-portrait-${lang}`} />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[220px_1fr]">
        <nav className="hidden lg:block" aria-label={t.eyebrow}>
          <ul className="sticky top-28 grid gap-1 text-sm">
            {bio.length > 0 && <li><a href="#bio" className="text-muted hover:text-fg">{h("bio")}</a></li>}
            {sections.map(([id, label]) => <li key={id}><a href={`#${id}`} className="text-muted hover:text-fg">{label}</a></li>)}
          </ul>
        </nav>

        <div className="min-w-0 space-y-20">
          {bio.length > 0 && (
            <Section id="bio" title={h("bio")}>
              <div className="max-w-3xl space-y-4 text-lg leading-relaxed">{bio.map((b, i) => <p key={i} dir="auto">{b}</p>)}</div>
            </Section>
          )}

          {p.academic.length > 0 && (
            <Section id="academic" title={h("academic")}>
              <ol className="relative space-y-8 border-s-2 border-sun ps-8">
                {p.academic.map((a, i) => (
                  <li key={i} className="relative">
                    <span className="absolute top-2 -start-[2.45rem] h-3.5 w-3.5 rounded-full border-2 border-bg bg-coral" aria-hidden />
                    <p dir="auto" className="text-2xl font-semibold">{a.title}</p>
                    {(a.inst || a.year) && <p dir="auto" className="mt-1 text-muted">{[a.inst, a.year].filter(Boolean).join(" · ")}</p>}
                    {(a.status || a.note) && (
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                        {a.status && <StatusBadge status={a.status} />}
                        {a.note && <span dir="auto" className="text-muted">{a.note}</span>}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {p.professional.length > 0 && (
            <Section id="professional" title={h("professional")}>
              <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
                {p.professional.map((r) => <li key={r} dir="auto" className="bg-bg p-5">{r}</li>)}
              </ul>
            </Section>
          )}

          {p.teaching.length > 0 && <Section id="teaching" title={h("teaching")}><ExpList items={p.teaching} /></Section>}
          {p.leadership.length > 0 && <Section id="leadership" title={h("leadership")}><ExpList items={p.leadership} /></Section>}

          {p.awards.length > 0 && (
            <Section id="awards" title={h("awards")}>
              <ul className="space-y-3">
                {p.awards.map((a, i) => (
                  <li key={i} dir="auto" className="flex flex-wrap items-baseline gap-x-3 border-b border-line pb-3">
                    <span className="font-serif text-xl">{a.title}</span>
                    {(a.by || a.year) && <span className="text-sm text-muted">{[a.by, a.year].filter(Boolean).join(" · ")}</span>}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {items.length > 0 && (
            <Section id="research" title={h("research")}>
              <ul className="space-y-5">
                {items.slice(0, 4).map((r) => (
                  <li key={r.id} className="rounded-2xl border border-line p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={lang === "en" ? STATUS_EN[r.status] : <T k={`rs.${r.status}` as DictKey} />} />
                      <span className="text-xs text-muted">{[r.category, r.year].filter(Boolean).join(" · ")}</span>
                    </div>
                    <p dir="auto" className="mt-3 text-xl leading-snug font-semibold">{r.title}</p>
                    {r.venue && <p className="mt-1 text-sm text-muted">{r.venue}</p>}
                  </li>
                ))}
              </ul>
              <Link href="/research" className="btn-ghost mt-6">{h("allResearch")} <span aria-hidden className="inline-block rtl:rotate-180">→</span></Link>
            </Section>
          )}

          <section className="rounded-3xl bg-gradient-to-br from-emerald-deep to-grape p-10 text-ivory">
            <h2 className="text-3xl font-bold">{h("ctaTitle")}</h2>
            <p className="mt-3 max-w-xl text-ivory/70">{h("ctaBody")}</p>
            <Link href="/collaborate" className="btn-primary mt-7 !bg-gold !text-navy">{h("collab")}</Link>
          </section>
        </div>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="text-3xl font-bold">{title}</h2>
      <div className="rule-gold mt-4 mb-8 max-w-24" />
      {children}
    </section>
  );
}

function ExpList({ items }: { items: ExperienceItem[] }) {
  return (
    <ul className="space-y-4">
      {items.map((e, i) => (
        <li key={i} dir="auto" className="border-b border-line pb-4">
          <p className="font-medium">{e.role}</p>
          {(e.org || e.period) && <p className="text-sm text-muted">{[e.org, e.period].filter(Boolean).join(" · ")}</p>}
          {e.note && <p className="mt-1 text-sm">{e.note}</p>}
        </li>
      ))}
    </ul>
  );
}
