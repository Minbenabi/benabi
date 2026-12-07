"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LANG_META, type DictKey, type Lang } from "@/lib/i18n";
import { T } from "../i18n";
import { useLang, useT } from "../lang-client";
import { usePlayer } from "../quran/player";
import Image from "next/image";

/** Founder-supplied caricature (2026-12-07), cropped to the face. Not AI-altered here. */
const AVATAR = "/benabi/avatar.jpg";

type Msg = { role: "user" | "assistant"; content: string; lang: Lang; notice?: DictKey };

const GREETED = "benabi-greeted";
const SUGGESTIONS: DictKey[] = ["chat.q1", "chat.q2", "chat.q3"];

/**
 * Benabi — floating welcome avatar. Greets each visitor once per session, then opens
 * a small chat (AI answers via /api/chat). Nothing auto-plays; no data is stored.
 */
export function BenabiChat() {
  const lang = useLang();
  const tr = useT();
  const { track } = usePlayer();
  const [greet, setGreet] = useState(false);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(GREETED) === "1";
    } catch {}
    if (seen) return;
    const show = setTimeout(() => setGreet(true), 1400);
    // Tuck the greeting away after a while so it never sits on top of content.
    const hide = setTimeout(() => setGreet(false), 16000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const dismissGreeting = () => {
    setGreet(false);
    try {
      sessionStorage.setItem(GREETED, "1");
    } catch {}
  };

  const openChat = () => {
    dismissGreeting();
    setOpen(true);
  };

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history = [...msgs.filter((m) => !m.notice && m.content), { role: "user" as const, content: q, lang }];
    setMsgs((m) => [...m, { role: "user", content: q, lang }, { role: "assistant", content: "", lang }]);
    setInput("");
    setBusy(true);

    const setLast = (fn: (m: Msg) => Msg) => setMsgs((all) => [...all.slice(0, -1), fn(all[all.length - 1])]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, messages: history.slice(-12).map(({ role, content }) => ({ role, content })) }),
      });
      if (!res.ok || !res.body) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setLast((m) => ({ ...m, notice: err.error === "disabled" ? "chat.off" : err.error === "busy" ? "chat.busy" : "chat.error" }));
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        const cut = acc.indexOf("\u0000");
        const visible = cut === -1 ? acc : acc.slice(0, cut);
        setLast((m) => ({ ...m, content: visible }));
      }
      const marker = acc.split("\u0000")[1];
      if (marker) setLast((m) => ({ ...m, notice: marker === "BUSY" ? "chat.busy" : "chat.error", content: marker === "REFUSAL" ? "" : m.content }));
    } catch {
      setLast((m) => ({ ...m, notice: "chat.error" }));
    } finally {
      setBusy(false);
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };

  const lift = track ? "bottom-24" : "bottom-5";

  return (
    <>
      {/* Greeting bubble */}
      {greet && !open && (
        <div className={`bn-pop fixed end-5 ${track ? "bottom-[11.5rem]" : "bottom-28"} z-40 w-[min(19rem,calc(100vw-2.5rem))] rounded-3xl rounded-ee-md border-2 border-forest/15 bg-bg p-4 shadow-2xl`}>
          <button onClick={dismissGreeting} aria-label={tr("chat.dismiss")} className="absolute end-2 top-2 rounded-full p-1.5 text-muted hover:bg-surface">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <p className="pe-6 text-lg font-semibold text-forest dark:text-gold"><T k="hero.salam" /> 👋</p>
          <p className="mt-1 text-[0.95rem]">
            <T k="chat.welcome" /> <strong lang="en">Benabi</strong>.
          </p>
          <p className="mt-1 text-sm text-muted"><T k="chat.ask" /></p>
          <button onClick={openChat} className="mt-3 inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory hover:bg-emerald-deep dark:bg-gold dark:text-ink">
            <T k="chat.open" /> <span lang="en">Benabi</span>
          </button>
        </div>
      )}

      {/* Floating avatar */}
      {!open && (
        <button
          onClick={openChat}
          aria-label={`${tr("chat.open")} Benabi`}
          className={`group fixed end-5 ${lift} z-40 flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-gradient-to-br from-sun to-coral p-1 shadow-xl ring-4 ring-bg transition-transform hover:scale-110 ${greet ? "bn-float" : ""}`}
        >
          <Image src={AVATAR} alt="" width={128} height={128} priority className="h-full w-full rounded-full object-cover" />
          <span className="absolute -top-1 end-0 h-4 w-4 rounded-full border-2 border-bg bg-mint" aria-hidden />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <section
          role="dialog"
          aria-label={`${tr("chat.open")} Benabi`}
          className={`bn-pop fixed end-3 ${track ? "bottom-24" : "bottom-3"} z-[55] flex max-h-[min(40rem,calc(100dvh-6rem))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl border border-line bg-bg shadow-2xl`}
        >
          <header className="flex items-center gap-3 bg-gradient-to-r from-forest to-emerald-deep px-4 py-3 text-ivory">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-sun to-coral p-0.5">
              <Image src={AVATAR} alt="" width={96} height={96} className="h-full w-full rounded-full object-cover" />
            </span>
            <div className="flex-1">
              <p className="font-semibold" lang="en">Benabi</p>
              <p className="text-xs text-ivory/70" lang="en">BENABI.my</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label={tr("chat.close")} className="rounded-full p-2 hover:bg-ivory/10">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            <Bubble role="assistant">
              <p className="font-semibold"><T k="hero.salam" /> 👋</p>
              <p className="mt-1"><T k="chat.welcome" /> <span lang="en">Benabi</span>. <T k="chat.ask" /></p>
            </Bubble>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((k) => (
                  <button key={k} onClick={() => void ask(tr(k))} className="rounded-full border border-forest/25 bg-surface px-3 py-1.5 text-sm text-forest hover:bg-forest hover:text-ivory dark:border-gold/30 dark:text-gold dark:hover:bg-gold dark:hover:text-ink">
                    <T k={k} />
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <Bubble key={i} role={m.role} lang={m.lang}>
                {m.content ? (
                  <p className="whitespace-pre-wrap" dir="auto">{m.content}</p>
                ) : busy && i === msgs.length - 1 && !m.notice ? (
                  <p className="flex items-center gap-1 text-muted" aria-label={tr("chat.typing")}>
                    <span className="bn-twinkle h-2 w-2 rounded-full bg-current" />
                    <span className="bn-twinkle h-2 w-2 rounded-full bg-current [animation-delay:.2s]" />
                    <span className="bn-twinkle h-2 w-2 rounded-full bg-current [animation-delay:.4s]" />
                  </p>
                ) : null}
                {m.notice && (
                  <p className="text-sm">
                    <T k={m.notice} />{" "}
                    {m.notice === "chat.off" && (
                      <Link href="/contact" className="font-semibold underline" onClick={() => setOpen(false)}>
                        <T k="chat.contact" />
                      </Link>
                    )}
                  </p>
                )}
              </Bubble>
            ))}
          </div>

          <form onSubmit={onSubmit} className="border-t border-line p-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, 1000))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void ask(input);
                  }
                }}
                rows={1}
                dir="auto"
                lang={LANG_META[lang].html}
                placeholder={tr("chat.placeholder")}
                aria-label={tr("chat.placeholder")}
                className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-line bg-surface px-4 py-2.5 text-[0.95rem] focus:border-forest focus:outline-none dark:focus:border-gold"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label={tr("chat.send")}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-ivory disabled:opacity-40 dark:bg-gold dark:text-ink"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </div>
            <p className="mt-2 text-[0.7rem] leading-snug text-muted">
              <T k="chat.ai" /> <T k="chat.privacy" />
            </p>
          </form>
        </section>
      )}
    </>
  );
}

function Bubble({ role, lang, children }: { role: "user" | "assistant"; lang?: Lang; children: React.ReactNode }) {
  const mine = role === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        lang={lang ? LANG_META[lang].html : undefined}
        className={`max-w-[85%] rounded-3xl px-4 py-2.5 text-[0.95rem] ${
          mine ? "rounded-ee-md bg-forest text-ivory dark:bg-gold dark:text-ink" : "rounded-es-md bg-sand text-ink dark:bg-surface dark:text-fg"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
