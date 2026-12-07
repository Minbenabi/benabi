import type { Metadata } from "next";
import Image from "next/image";
import { T } from "@/components/i18n";
import { isShopeeUrl } from "@/lib/shop/shopee";
import { shop, type ShopProduct } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kedai BENABI",
  description: "Buku dan produk digital BENABI: beli terus di BENABI.my atau melalui kedai BENABI di Shopee.",
};

/** Cartoon shopping bag with books: hand-coded SVG, no people. */
function BagArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden>
      <ellipse cx="120" cy="204" rx="86" ry="10" fill="#000" opacity="0.08" />
      {/* books peeking out */}
      <g className="bn-float" style={{ animationDelay: "-1s" }}>
        <rect x="70" y="30" width="34" height="70" rx="5" fill="var(--color-grape)" transform="rotate(-12 87 65)" />
        <rect x="104" y="20" width="32" height="76" rx="5" fill="var(--color-sky)" />
        <rect x="138" y="34" width="30" height="64" rx="5" fill="var(--color-coral)" transform="rotate(10 153 66)" />
        <path d="M112 36h16M112 46h16" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </g>
      {/* bag */}
      <path d="M44 84h152l-12 112H56Z" fill="#ee4d2d" />
      <path d="M44 84h152l-3 22H47Z" fill="#000" opacity="0.08" />
      <path d="M88 84c0-30 64-30 64 0" stroke="#10241c" strokeWidth="7" fill="none" strokeLinecap="round" />
      {/* friendly face on the bag */}
      <circle cx="100" cy="136" r="6" fill="#fff" />
      <circle cx="140" cy="136" r="6" fill="#fff" />
      <circle cx="101" cy="137" r="3" fill="#10241c" className="bn-blink" />
      <circle cx="141" cy="137" r="3" fill="#10241c" className="bn-blink" />
      <path d="M106 156c8 8 20 8 28 0" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="86" cy="152" r="6" fill="var(--color-blush)" opacity="0.7" />
      <circle cx="154" cy="152" r="6" fill="var(--color-blush)" opacity="0.7" />
      {/* sparkles */}
      <path className="bn-twinkle" d="M206 52l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="var(--color-sun)" />
      <path className="bn-twinkle" style={{ animationDelay: "1s" }} d="M30 60l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="var(--color-sun)" />
    </svg>
  );
}

function ShopeeButton({ href, k }: { href: string; k: "store.cta" | "store.visit" }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full bg-[#ee4d2d] px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee4d2d]"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
        <path d="M5 8h14l-1.2 12H6.2Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M9 8a3 3 0 0 1 6 0" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <T k={k} />
      <span aria-hidden>↗</span>
    </a>
  );
}

function ProductCard({ p }: { p: ShopProduct }) {
  return (
    <li className="bn-card flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
      <div className="relative aspect-[4/5] bg-sun/30">
        {p.image ? (
          <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
        ) : (
          <BagArt className="absolute inset-0 m-auto h-3/4 w-3/4" />
        )}
        <span className="absolute start-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink">
          <T k={p.kind === "book" ? "store.books" : "store.digital"} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <h3 lang="ms" dir="auto" className="font-semibold leading-snug">{p.title}</h3>
        <div className="mt-auto">
          <ShopeeButton href={p.url} k="store.cta" />
        </div>
      </div>
    </li>
  );
}

export default function Page() {
  const shopUrl = isShopeeUrl(shop.shopeeUrl) ? shop.shopeeUrl : "";
  // Only products with a real Shopee link are shown.
  const products = shop.products.filter((p) => isShopeeUrl(p.url));
  const books = products.filter((p) => p.kind === "book");
  const digital = products.filter((p) => p.kind === "digital");

  return (
    <div data-i18n>
      <section className="relative overflow-hidden" style={{ background: "radial-gradient(circle at 80% 20%, rgba(238,77,45,0.14), transparent 55%), radial-gradient(circle at 10% 90%, rgba(255,201,60,0.25), transparent 50%)" }}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-24">
          <div>
            <p className="inline-block rounded-full bg-sun px-4 py-1 text-sm font-semibold text-ink"><T k="store.kicker" /></p>
            <h1 className="mt-5 text-4xl font-bold text-balance sm:text-5xl"><T k="store.title" /></h1>
            <p className="mt-5 max-w-lg text-lg text-muted"><T k="store.body" /></p>
            {/* Two sales channels: direct on BENABI.my (primary, being built) and Shopee. */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border-2 border-mint/50 bg-surface p-5 shadow-sm">
                <p className="text-lg font-bold">🛒 <T k="store.direct" /></p>
                <p className="mt-2 text-sm text-muted"><T k="store.directSoon" /></p>
              </div>
              <div className="rounded-3xl border-2 border-[#ee4d2d]/40 bg-surface p-5 shadow-sm">
                <p className="text-lg font-bold">🧡 Shopee</p>
                <div className="mt-3">
                  {shopUrl ? (
                    <ShopeeButton href={shopUrl} k="store.visit" />
                  ) : (
                    <p className="text-sm text-muted"><T k="store.soon" /></p>
                  )}
                </div>
              </div>
            </div>
            <p className="mt-5 text-sm text-muted"><T k="store.note" /></p>
          </div>
          <BagArt className="mx-auto w-full max-w-sm" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        {products.length === 0 ? (
          <p className="rounded-3xl bg-surface px-6 py-10 text-center text-muted shadow-sm"><T k="store.empty" /></p>
        ) : (
          <>
            {books.length > 0 && (
              <>
                <h2 className="text-2xl font-bold"><T k="store.books" /></h2>
                <ul className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-4">{books.map((p) => <ProductCard key={p.url} p={p} />)}</ul>
              </>
            )}
            {digital.length > 0 && (
              <>
                <h2 className="mt-14 text-2xl font-bold"><T k="store.digital" /></h2>
                <ul className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-4">{digital.map((p) => <ProductCard key={p.url} p={p} />)}</ul>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}
