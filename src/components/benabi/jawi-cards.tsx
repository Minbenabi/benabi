"use client";

import { useState } from "react";
import { DICT } from "@/lib/i18n/dict";
import { JAWI } from "@/lib/i18n/jawi";

/**
 * The six letters unique to Jawi, each with an example word.
 * Jawi spellings come from JAWI (e-Munsyi Jawi, DBP) — not typed by hand.
 */
const LETTERS = [
  { letter: "چ", name: "ca", word: "word.cawan", color: "bg-coral" },
  { letter: "ڠ", name: "nga", word: "word.bunga", color: "bg-sun" },
  { letter: "ڤ", name: "pa", word: "word.pena", color: "bg-mint" },
  { letter: "ڽ", name: "nya", word: "word.nyamuk", color: "bg-sky" },
  { letter: "ۏ", name: "va", word: "word.video", color: "bg-grape" },
  { letter: "ݢ", name: "ga", word: "word.guru", color: "bg-blush" },
] as const;

export function JawiCards() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const toggle = (k: string) => setFlipped((f) => ({ ...f, [k]: !f[k] }));
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {LETTERS.map((l, i) => {
        const on = !!flipped[l.letter];
        return (
          <li key={l.letter} className="bn-flip h-44" data-flipped={on}>
            {/* A div (not <button>): buttons flatten 3D transforms, which hides the back face. */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => toggle(l.letter)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle(l.letter);
                }
              }}
              aria-pressed={on}
              className="bn-flip-inner block w-full cursor-pointer rounded-3xl text-ink"
            >
              <span className={`bn-flip-face flex flex-col items-center justify-center rounded-3xl ${l.color} shadow-md`} style={{ rotate: `${i % 2 ? 2 : -2}deg` }}>
                <span lang="ms-Arab" className="text-6xl leading-none">{l.letter}</span>
                <span className="mt-3 rounded-full bg-white/70 px-3 py-0.5 text-sm font-semibold" lang="ms">{l.name}</span>
              </span>
              <span className="bn-flip-face bn-flip-back flex flex-col items-center justify-center gap-1 rounded-3xl border-4 border-dashed border-current/20 bg-surface px-2 text-fg">
                <span lang="ms-Arab" className="text-4xl">{JAWI[l.word]}</span>
                <span lang="ms" className="text-base font-semibold">{DICT[l.word].ms}</span>
                <span lang="en" className="l-en text-xs text-muted">{DICT[l.word].en}</span>
                <span lang="ar" className="l-ar text-sm text-muted">{DICT[l.word].ar}</span>
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
