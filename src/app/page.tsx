import Link from "next/link";
import { CardArt, HeroScene, ProgressRing, Wave } from "@/components/benabi/art";
import { JawiCards } from "@/components/benabi/jawi-cards";
import Image from "next/image";
import { T } from "@/components/i18n";
import { NewsletterForm } from "@/components/newsletter-form";
import { ContinueListening } from "@/components/quran/player";
import { getProfile } from "@/lib/cms/data";
import type { DictKey } from "@/lib/i18n";
import { getQuranLibrary } from "@/lib/quran/data";
import { TOTAL_VERSES } from "@/lib/quran/model";
import { innovations } from "@/lib/site";

/**
 * Homepage — youth-first and playful (founder's direction, 2026-12-07):
 * BENABI leads; the founder appears as founder; Jawi is the default language.
 * Still honest: no fake stats, testimonials or logos — progress numbers are real.
 */
export default function Home() {
  return (
    <div data-i18n>
      <Hero />
      <Adventures />
      <QuranSection />
      <Turath />
      <JawiSection />
      <Academy />
      <Innovations />
      <Founder />
      <Collaboration />
    </div>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${className}`}>{children}</span>;
}

/* ── Hero ─────────────────────────────────────────────── */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_24rem_at_85%_0%,rgb(255_201_60/0.22),transparent_70%),radial-gradient(30rem_22rem_at_0%_70%,rgb(60_207_145/0.18),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-2 lg:pt-16 lg:pb-24">
        <div className="bn-pop">
          <Pill className="bg-mint/20 text-forest dark:text-mint">
            <span aria-hidden>✨</span> <T k="hero.kicker" />
          </Pill>
          <h1 className="mt-6 font-serif text-[2.6rem] leading-[1.05] font-semibold text-balance sm:text-6xl lg:text-[4.4rem]">
            <T k="brand.tagline" />
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            <T k="hero.body" />
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/quran" className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 font-semibold text-ivory shadow-lg shadow-forest/25 transition hover:-translate-y-0.5 hover:bg-emerald-deep dark:bg-gold dark:text-ink">
              <span aria-hidden>🎧</span> <T k="hero.listen" />
            </Link>
            <Link href="#teroka" className="inline-flex items-center gap-2 rounded-full border-2 border-forest/20 px-6 py-3.5 font-semibold transition hover:-translate-y-0.5 hover:border-forest dark:border-ivory/20 dark:hover:border-gold">
              <T k="hero.explore" /> <span aria-hidden>↓</span>
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[34rem]">
          <HeroScene className="w-full drop-shadow-2xl" />
          {/* Benabi greets from the hill */}
          <div className="absolute bottom-[8%] start-[33%] w-[34%] bn-float">
            {/* Founder-supplied caricature (not AI-altered here). */}
            <Image src="/benabi/avatar.jpg" alt="Benabi" width={256} height={256} priority className="aspect-square w-full rounded-full border-4 border-bg bg-gradient-to-br from-sun to-coral object-cover p-1 shadow-xl" />
          </div>
          <div className="bn-pop absolute top-[42%] end-[2%] rounded-2xl rounded-es-sm bg-bg px-4 py-2 text-base font-semibold shadow-xl" style={{ animationDelay: ".6s" }}>
            <T k="hero.salam" /> 👋
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Adventure cards ──────────────────────────────────── */
const CARDS: { href: string; title: DictKey; body: DictKey; art: Parameters<typeof CardArt>[0]["kind"]; bg: string }[] = [
  { href: "/quran", title: "nav.quran", body: "card.quran", art: "quran", bg: "bg-mint/25" },
  { href: "/turath", title: "nav.turath", body: "card.turath", art: "turath", bg: "bg-sun/30" },
  { href: "/jawi", title: "nav.jawi", body: "card.jawi", art: "jawi", bg: "bg-sky/25" },
  { href: "/academy", title: "nav.academy", body: "card.academy", art: "academy", bg: "bg-grape/20" },
  { href: "/innovations", title: "nav.innovations", body: "card.innovations", art: "innovations", bg: "bg-coral/20" },
  { href: "/research", title: "nav.research", body: "card.research", art: "research", bg: "bg-blush/25" },
];

function Adventures() {
  return (
    <section id="teroka" className="scroll-mt-20 mx-auto max-w-7xl px-5 pb-20 sm:px-8">
      <div className="text-center">
        <h2 className="font-serif text-4xl font-semibold sm:text-5xl"><T k="explore.title" /> <span aria-hidden>🚀</span></h2>
        <p className="mt-3 text-muted"><T k="explore.body" /></p>
      </div>
      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((c, i) => (
          <li key={c.href} className="bn-reveal">
            <Link href={c.href} className={`bn-card group flex h-full items-center gap-5 rounded-[2rem] ${c.bg} p-6`} style={{ rotate: `${i % 2 ? 0.6 : -0.6}deg` }}>
              <CardArt kind={c.art} className="h-24 w-28 shrink-0" />
              <span>
                <span className="block font-serif text-2xl font-semibold"><T k={c.title} /></span>
                <span className="mt-1 block text-[0.95rem] text-muted"><T k={c.body} /></span>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-forest group-hover:gap-2 dark:text-gold" aria-hidden>
                  <Arrow />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── BENABI Quran ─────────────────────────────────────── */
async function QuranSection() {
  const lib = await getQuranLibrary();
  const c = lib.coverage;
  const pct = (c.publishedVerses / TOTAL_VERSES) * 100;
  const links: [string, DictKey][] = [
    ["/quran", "quran.bySurah"],
    ["/quran", "quran.byJuz"],
    ["/quran/listen", "quran.library"],
    ["/quran/reciter", "quran.reciter"],
  ];
  return (
    <section className="text-emerald-deep">
      <Wave />
      <div className="relative overflow-hidden bg-emerald-deep text-ivory">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-30">
          {[...Array(14)].map((_, i) => (
            <span
              key={i}
              className="bn-twinkle absolute h-1.5 w-1.5 rounded-full bg-sun"
              style={{ top: `${(i * 37) % 95}%`, left: `${(i * 61) % 97}%`, animationDelay: `${(i % 5) * 0.6}s` }}
            />
          ))}
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <Pill className="bg-ivory/10 text-sun">BENABI Quran</Pill>
            <p lang="ar" className="arabic mt-6 text-6xl leading-tight text-gold sm:text-7xl">القرآن الكريم</p>
            <h2 className="mt-6 max-w-xl font-serif text-3xl leading-snug sm:text-4xl"><T k="quran.title" /></h2>
            <nav className="mt-8 flex flex-wrap gap-2">
              {links.map(([href, k]) => (
                <Link key={k} href={href} className="rounded-full bg-ivory/10 px-4 py-2 text-sm font-semibold transition hover:bg-sun hover:text-ink">
                  <T k={k} />
                </Link>
              ))}
            </nav>
          </div>
          <div className="rounded-[2rem] bg-ivory/5 p-8 ring-1 ring-ivory/10 lg:col-span-5">
            {/* Real, computed progress — 30 juz is claimed only once actually published. */}
            <p className="text-center text-sm font-semibold text-sun"><T k={c.allComplete ? "quran.complete" : "quran.progress"} /></p>
            <div className="mt-4">
              <ProgressRing pct={pct}>
                <span className="font-serif text-5xl tabular-nums">{c.completeJuz}</span>
                <span className="text-sm text-ivory/70">/ 30 <T k="quran.juz" /></span>
              </ProgressRing>
            </div>
            <p className="mt-4 text-center text-sm text-ivory/70 tabular-nums">
              {c.publishedVerses.toLocaleString("en")} / {TOTAL_VERSES.toLocaleString("en")} <T k="quran.verses" /> · {c.completeSurahs} <T k="quran.surahs" />
            </p>
            <div className="mt-6 border-t border-ivory/10 pt-5">
              {/* Not yet translated (Rumi): let the browser pick its direction. */}
              <div lang="ms" dir="auto"><ContinueListening /></div>
            </div>
          </div>
        </div>
      </div>
      <Wave flip />
    </section>
  );
}

/* ── Turath comics (no character art until approved) ──── */
const EPISODES: DictKey[] = ["ep.1", "ep.2", "ep.3", "ep.4", "ep.5", "ep.6"];
const PANEL = ["bg-sun", "bg-mint", "bg-sky", "bg-coral", "bg-grape", "bg-blush"];

function Turath() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <Pill className="bg-sun/30 text-ink dark:text-sun"><span aria-hidden>💬</span> <T k="nav.turath" /></Pill>
          <p lang="ar" className="arabic mt-6 text-5xl text-forest dark:text-gold">أيها الولد</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight font-semibold"><T k="turath.title" /></h2>
          <p className="mt-4 max-w-md text-muted"><T k="turath.body" /></p>
          <Link href="/turath" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-ivory transition hover:-translate-y-0.5 dark:bg-ivory dark:text-ink">
            <T k="turath.cta" /> <Arrow />
          </Link>
        </div>
        <div className="lg:col-span-7">
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {EPISODES.map((k, i) => (
              <li
                key={k}
                className={`bn-card bn-reveal relative flex min-h-36 flex-col justify-between overflow-hidden rounded-2xl border-[3px] border-ink p-4 text-ink ${PANEL[i]}`}
                style={{ rotate: `${[-2, 1.5, -1, 2, -1.5, 1][i]}deg` }}
              >
                <span aria-hidden className="bn-halftone pointer-events-none absolute inset-0 text-ink/10" />
                <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-white font-bold tabular-nums">{i + 1}</span>
                <span className="relative mt-4 rounded-xl border-2 border-ink bg-white px-3 py-2 text-[0.95rem] leading-snug font-semibold">
                  <T k={k} />
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-muted"><T k="turath.note" /></p>
        </div>
      </div>
    </section>
  );
}

/* ── Jawi ─────────────────────────────────────────────── */
function JawiSection() {
  return (
    <section className="bg-sand/60 dark:bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Pill className="bg-sky/25 text-forest dark:text-sky"><span aria-hidden>🔤</span> <T k="nav.jawi" /></Pill>
            <h2 className="mt-5 font-serif text-4xl font-semibold"><T k="jawi.title" /></h2>
            <p className="mt-3 max-w-xl text-muted"><T k="jawi.body" /></p>
          </div>
          <Link href="/publishing" className="inline-flex items-center gap-2 self-start rounded-full border-2 border-forest/20 px-5 py-2.5 text-sm font-semibold hover:border-forest dark:border-ivory/20 sm:self-auto">
            <T k="jawi.cta" /> <Arrow />
          </Link>
        </div>
        <div className="mt-10">
          <JawiCards />
        </div>
        <div className="mt-10 grid overflow-hidden rounded-[2rem] bg-bg shadow-sm sm:grid-cols-2">
          <p lang="ms" dir="ltr" className="p-8 font-serif text-3xl">Membina Generasi Rabbani</p>
          <p lang="ms-Arab" dir="rtl" className="bg-forest p-8 text-3xl text-ivory">ممبينا ݢينراسي رباني</p>
        </div>
        <p className="mt-3 text-xs text-muted"><T k="jawi.publish" /> · <T k="jawi.source" /></p>
      </div>
    </section>
  );
}

/* ── Academy ──────────────────────────────────────────── */
const TRACKS: { t: DictKey; aud: DictKey; age?: string; emoji: string; bg: string }[] = [
  { t: "track.1", aud: "aud.teens", age: "13–17", emoji: "📱", bg: "bg-mint/25" },
  { t: "track.2", aud: "aud.youth", age: "18–30", emoji: "🧭", bg: "bg-sky/25" },
  { t: "track.3", aud: "aud.teachers", emoji: "🤖", bg: "bg-grape/20" },
  { t: "track.4", aud: "aud.parents", emoji: "🏡", bg: "bg-sun/30" },
];

function Academy() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
      <div className="text-center">
        <Pill className="bg-grape/15 text-grape"><span aria-hidden>🎓</span> <T k="nav.academy" /></Pill>
        <h2 className="mt-5 font-serif text-4xl font-semibold"><T k="academy.title" /></h2>
      </div>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TRACKS.map((tr) => (
          <li key={tr.t} className={`bn-card bn-reveal rounded-[2rem] ${tr.bg} p-6`}>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-bg text-3xl shadow-sm" aria-hidden>{tr.emoji}</span>
            <p className="mt-5 font-serif text-2xl leading-snug font-semibold"><T k={tr.t} /></p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-bg px-3 py-1"><T k={tr.aud} />{tr.age && <span lang="en" dir="ltr"> · {tr.age}</span>}</span>
              <span className="rounded-full bg-ink/80 px-3 py-1 text-ivory"><T k="ui.soon" /></span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Innovations ──────────────────────────────────────── */
const INNOV_KEYS: Record<string, DictKey> = {
  "Meta Didik": "innov.metadidik",
  "SistemGuru.My": "innov.sistemguru",
  EZDTHO: "innov.ezdtho",
  "KOMAU.my": "innov.komau",
};
const INNOV_BG = ["from-sky to-mint", "from-sun to-coral", "from-grape to-sky", "from-mint to-sun"];

function Innovations() {
  return (
    <section className="bg-forest text-ivory">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <Pill className="bg-ivory/10 text-sun"><span aria-hidden>💡</span> <T k="nav.innovations" /></Pill>
        <h2 className="mt-5 max-w-2xl font-serif text-4xl leading-tight font-semibold"><T k="innov.title" /></h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {innovations.map((p, i) => {
            const inner = (
              <>
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${INNOV_BG[i % 4]} text-xl font-bold text-ink`} aria-hidden>
                  {p.name.slice(0, 1)}
                </span>
                <span lang="en" dir="ltr" className="mt-5 block font-serif text-2xl font-semibold">{p.name}</span>
                <span className="mt-2 block text-sm text-ivory/75"><T k={INNOV_KEYS[p.name]} /></span>
                {p.url && <span lang="en" dir="ltr" className="mt-4 block text-sm font-semibold text-sun">{new URL(p.url).host} ↗</span>}
              </>
            );
            return (
              <li key={p.name}>
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="bn-card block h-full rounded-[2rem] bg-ivory/5 p-6 ring-1 ring-ivory/10 hover:bg-ivory/10">
                    {inner}
                  </a>
                ) : (
                  <div className="h-full rounded-[2rem] bg-ivory/5 p-6 ring-1 ring-ivory/10">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ── Founder (presented as founder only) ──────────────── */
async function Founder() {
  const { profile } = await getProfile();
  return (
    <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:py-24">
      <div className="grid items-center gap-8 rounded-[2.5rem] bg-surface p-6 ring-1 ring-line sm:grid-cols-[11rem_1fr] sm:p-10">
        <div className="relative mx-auto h-44 w-44 overflow-hidden rounded-full bg-forest ring-8 ring-sun/30">
          {profile.photoUrl ? (
            // Real photo uploaded by the founder via the CMS — never AI-generated or altered.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.photoUrl} alt={profile.name} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center font-serif text-6xl text-gold" aria-hidden>AM</span>
          )}
        </div>
        <div>
          <Pill className="bg-sun/30 text-ink dark:text-sun"><T k="founder.role" /></Pill>
          <p lang="ms" dir="ltr" className="mt-4 font-serif text-3xl font-semibold">{profile.name}</p>
          <p className="mt-3 text-muted"><T k="founder.body" /></p>
          <Link href="/portfolio" className="mt-6 inline-flex items-center gap-2 font-semibold text-forest hover:underline dark:text-gold">
            <T k="founder.cta" /> <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ── Collaboration + bulletin ─────────────────────────── */
function Collaboration() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2.5rem] bg-gradient-to-br from-sun/40 to-coral/30 p-8 sm:p-12">
          <h2 className="font-serif text-4xl leading-tight font-semibold sm:text-5xl"><T k="collab.title" /> <span aria-hidden>🤝</span></h2>
          <p className="mt-4 max-w-lg text-ink/75 dark:text-fg/75"><T k="collab.body" /></p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/collaborate" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-ivory transition hover:-translate-y-0.5">
              <T k="collab.cta" /> <Arrow />
            </Link>
            <Link href="/contact" className="inline-flex items-center rounded-full border-2 border-ink/20 px-6 py-3 font-semibold hover:border-ink dark:border-fg/30">
              <T k="nav.contact" />
            </Link>
          </div>
        </div>
        <div className="rounded-[2.5rem] bg-emerald-deep p-8 text-ivory sm:p-12">
          <p className="text-sm font-semibold text-sun">BENABI · <T k="news.title" /></p>
          <p className="mt-4 font-serif text-2xl leading-snug"><T k="news.body" /></p>
          <div lang="ms" dir="auto"><NewsletterForm /></div>
        </div>
      </div>
    </section>
  );
}
