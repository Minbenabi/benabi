"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULT_LANG, LANGS, LANG_META, LANG_STORAGE_KEY, isLang, t, type DictKey, type Lang } from "@/lib/i18n";

const EVENT = "benabi-lang";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}
const read = (): Lang => {
  const v = document.documentElement.getAttribute("data-lang");
  return isLang(v) ? v : DEFAULT_LANG;
};

/** Current language (server snapshot = Jawi default, then the visitor's choice). */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_LANG);
}

/** Translator for attribute strings (aria-label, placeholder, title). */
export function useT() {
  const lang = useLang();
  return (k: DictKey) => t(k, lang);
}

export function setLang(l: Lang) {
  const h = document.documentElement;
  h.setAttribute("data-lang", l);
  h.lang = LANG_META[l].html;
  h.dir = LANG_META[l].dir;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, l);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

const GlobeIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" />
  </svg>
);

/** Header language picker: Jawi (default) · Rumi · العربية · English. */
export function LangSwitcher() {
  const lang = useLang();
  const tr = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={tr("ui.language")}
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-3 text-sm hover:border-fg/40"
      >
        <GlobeIcon />
        <span lang={LANG_META[lang].html}>{LANG_META[lang].label}</span>
      </button>
      {open && (
        <ul role="menu" className="absolute end-0 z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-line bg-bg py-1 shadow-xl">
          {LANGS.map((l) => (
            <li key={l} role="none">
              <button
                role="menuitemradio"
                aria-checked={l === lang}
                lang={LANG_META[l].html}
                onClick={() => {
                  setLang(l);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-2.5 text-start ${l === lang ? "font-semibold text-forest dark:text-gold" : "hover:bg-surface"}`}
              >
                {LANG_META[l].label}
                {l === lang && <span aria-hidden>✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
