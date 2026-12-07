import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./brand";
import { T } from "./i18n";
import { isShopeeUrl } from "@/lib/shop/shopee";
import { brand, founder, legalNav, mainNav, moreNav, secondaryNav, shop } from "@/lib/site";

const profileLinks = [
  { key: "linkedin", label: "LinkedIn" },
  { key: "orcid", label: "ORCID" },
  { key: "researchgate", label: "ResearchGate" },
  { key: "scholar", label: "Google Scholar" },
] as const;

type Item = { href: string; label: string; k?: Parameters<typeof T>[0]["k"]; external?: boolean };

/** Footer: BENABI first; the founder is credited as founder, with the legacy line. */
export function Footer() {
  // Links that the founder does not yet own are hidden automatically.
  const profiles = profileLinks.filter((p) => founder.links[p.key]);
  // The Shopee shop link appears only once a real public shop URL is configured.
  const shopee: Item[] = isShopeeUrl(shop.shopeeUrl) ? [{ href: shop.shopeeUrl, label: "Shopee", external: true }] : [];
  return (
    <footer className="relative mt-10 overflow-hidden bg-emerald-deep text-ivory">
      <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-10 w-full fill-bg">
        <path d="M0 0h1440v20c-120 22-240 34-360 34S840 30 720 30 480 52 360 52 120 40 0 20Z" />
      </svg>
      <div className="mx-auto max-w-7xl px-5 pt-10 pb-8 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4 [&_svg]:!text-gold">
            <Logo />
            <p className="mt-5 max-w-xs font-serif text-xl leading-snug"><T k="brand.tagline" /></p>
            <p className="mt-4 max-w-xs text-sm text-ivory/70"><T k="footer.legacy" /></p>
            {founder.links.email && (
              <a href={`mailto:${founder.links.email}`} className="mt-4 inline-block text-sm text-ivory/70 hover:text-gold">{founder.links.email}</a>
            )}
          </div>
          <Col title={<T k="nav.explore" />} items={mainNav.slice(1)} />
          <Col title={<T k="nav.more" />} items={[...secondaryNav, ...moreNav, ...shopee]} />
          {profiles.length > 0 && (
            <Col title={<T k="nav.founder" />} items={profiles.map((p) => ({ href: founder.links[p.key], label: p.label, external: true }))} />
          )}
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {brand.copyrightYear} {brand.name} · <T k="footer.foundedBy" /> <span lang="ms">{founder.name}</span>
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {legalNav.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-gold"><T k={l.k} /></Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

function Col({ title, items }: { title: ReactNode; items: readonly Item[] }) {
  return (
    <div className="md:col-span-2">
      <p className="text-sm font-semibold text-gold">{title}</p>
      <ul className="mt-4 space-y-2 text-sm text-ivory/80">
        {items.map((i) => (
          <li key={i.href + i.label}>
            {i.external ? (
              <a href={i.href} target="_blank" rel="noopener noreferrer me" className="hover:text-gold">{i.label}</a>
            ) : (
              <Link href={i.href} className="hover:text-gold">{i.k ? <T k={i.k} /> : <span lang="en">{i.label}</span>}</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
