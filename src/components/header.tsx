"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./brand";
import { T } from "./i18n";
import { LangSwitcher, useT } from "./lang-client";
import { mainNav, secondaryNav } from "@/lib/site";

function ThemeToggle({ label }: { label: string }) {
  const toggle = () => {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("benabi-theme", dark ? "dark" : "light");
    } catch {}
  };
  return (
    <button onClick={toggle} aria-label={label} className="icon-btn">
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] dark:hidden" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
      <svg viewBox="0 0 24 24" className="hidden h-[18px] w-[18px] dark:block" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d={d} />
  </svg>
);

export function Header() {
  const pathname = usePathname();
  const tr = useT();
  // Menus remember the path they were opened on, so they close automatically on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [moreOn, setMoreOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const more = moreOn === pathname;
  const setOpen = (fn: (v: boolean) => boolean) => setOpenOn(fn(open) ? pathname : null);
  const setMore = (fn: (v: boolean) => boolean) => setMoreOn(fn(more) ? pathname : null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? "border-b border-line bg-bg/90 backdrop-blur-md" : "border-b border-transparent bg-bg"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" aria-label="BENABI">
          <Logo />
        </Link>

        <nav aria-label={tr("nav.explore")} className="hidden items-center gap-1 xl:flex">
          {mainNav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active(n.href) ? "page" : undefined}
              className={`rounded-full px-3.5 py-2 text-[0.92rem] transition-colors ${
                active(n.href) ? "bg-forest text-ivory dark:bg-gold dark:text-ink" : "text-muted hover:bg-surface hover:text-fg"
              }`}
            >
              <T k={n.k} />
            </Link>
          ))}
          <div className="relative">
            <button
              onClick={() => setMore((v) => !v)}
              aria-expanded={more}
              className="rounded-full px-3.5 py-2 text-[0.92rem] whitespace-nowrap text-muted hover:bg-surface hover:text-fg"
            >
              <T k="nav.more" /> <span aria-hidden>▾</span>
            </button>
            {more && (
              <div className="absolute end-0 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-bg py-2 shadow-xl">
                {secondaryNav.map((n) => (
                  <Link key={n.href} href={n.href} className="block px-4 py-2.5 text-sm text-muted hover:bg-surface hover:text-fg">
                    <T k={n.k} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-1">
          <LangSwitcher />
          <Link href="/search" aria-label={tr("ui.search")} className="icon-btn hidden sm:inline-flex">
            <Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4-4" />
          </Link>
          <Link href="/library" aria-label={tr("ui.library")} className="icon-btn hidden sm:inline-flex">
            <Icon d="M5 4h4v16H5zM10 4h4v16h-4zM15.5 4.5l3.8-1 3.7 15.5-3.8 1z" />
          </Link>
          <Link href="/cart" aria-label={tr("ui.cart")} className="icon-btn hidden sm:inline-flex">
            <Icon d="M3 4h2l2.4 11h10.2L20 8H6.2M9 20h.01M17 20h.01" />
          </Link>
          <Link href="/account" aria-label={tr("ui.account")} className="icon-btn">
            <Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />
          </Link>
          <ThemeToggle label={tr("ui.theme")} />
          <button className="icon-btn xl:hidden" aria-label={tr("ui.menu")} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <Icon d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-bg xl:hidden">
          <nav className="mx-auto grid max-w-7xl gap-2 px-5 py-5 sm:grid-cols-2" aria-label={tr("ui.menu")}>
            {mainNav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`rounded-2xl px-4 py-3 text-xl ${active(n.href) ? "bg-forest text-ivory dark:bg-gold dark:text-ink" : "bg-surface"}`}
              >
                <T k={n.k} />
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-1 pt-3 sm:col-span-2">
              {secondaryNav.map((n) => (
                <Link key={n.href} href={n.href} className="rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-surface">
                  <T k={n.k} />
                </Link>
              ))}
              <Link href="/cart" className="rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-surface sm:hidden">
                <T k="ui.cart" />
              </Link>
              <Link href="/search" className="rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-surface sm:hidden">
                <T k="ui.search" />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
