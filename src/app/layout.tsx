import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand";
import { Amiri, Instrument_Sans, Newsreader, Noto_Naskh_Arabic } from "next/font/google";
import { QuranPlayerProvider } from "@/components/quran/player";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { T } from "@/components/i18n";
import { BenabiChat } from "@/components/benabi/chat-widget";
import { DEFAULT_LANG, LANG_META, langInitScript } from "@/lib/i18n";
import { brand, founder } from "@/lib/site";
import "./globals.css";

// Editorial serif (optical sizes) + refined sans. Few families on purpose — see docs/DESIGN_SYSTEM.md.
const display = Newsreader({ variable: "--font-display", subsets: ["latin"], style: ["normal", "italic"], display: "swap" });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"], display: "swap" });
// Arabic (Quran headings, surah names): Amiri — classical Naskh. Jawi glyphs verified in its cmap.
const arabic = Amiri({ variable: "--font-amiri", subsets: ["arabic"], weight: ["400", "700"], display: "swap" });
// Jawi body text: Noto Naskh Arabic — cmap verified for چ ڠ ڤ ڽ ۏ ݢ ک (2026-12-07).
const naskh = Noto_Naskh_Arabic({
  variable: "--font-naskh",
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://benabi.my"),
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s · ${brand.name}`,
  },
  description:
    "Platform intelektual Islam kontemporari: pengajian al-Quran dan al-Sunnah, pembangunan sahsiah remaja, penyelidikan, penerbitan Rumi & Jawi, Komik Turath dan inovasi teknologi pendidikan.",
  authors: [{ name: founder.name }],
  openGraph: {
    type: "website",
    locale: "ms_MY",
    siteName: brand.name,
    url: "https://benabi.my",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F3EA" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1512" },
  ],
};

// Applies the saved/system theme before paint to avoid a flash.
const themeScript = `(function(){try{var t=localStorage.getItem('benabi-theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={LANG_META[DEFAULT_LANG].html} dir={LANG_META[DEFAULT_LANG].dir} data-lang={DEFAULT_LANG} suppressHydrationWarning className={`${display.variable} ${body.variable} ${naskh.variable} ${arabic.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: langInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">
          <T k="ui.skip" />
        </a>
        {/* Header reads the pathname; Suspense keeps routes with request-time params prerenderable. */}
        <Suspense
          fallback={
            <header className="mx-auto flex h-[72px] max-w-7xl items-center px-5 sm:px-8">
              <Link href="/" aria-label="BENABI"><Logo /></Link>
            </header>
          }
        >
          <Header />
        </Suspense>
        {/* Player lives here so recitation continues across page navigation. */}
        <QuranPlayerProvider>
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          {/* Benabi welcome avatar + chat; inside the player provider so it can sit above the mini player. */}
          <BenabiChat />
        </QuranPlayerProvider>
      </body>
    </html>
  );
}
