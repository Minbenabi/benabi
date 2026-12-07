import { LANGS, LANG_META, t, type DictKey } from "@/lib/i18n";

/**
 * Translated text. Renders one span per language; CSS shows only the active one.
 * Works in server and client components. For attributes (aria-label, placeholder)
 * use `useT()` from ./lang-client instead.
 */
export function T({ k }: { k: DictKey }) {
  return (
    <>
      {LANGS.map((l) => (
        <span key={l} className={`l-${l}`} lang={LANG_META[l].html}>
          {t(k, l)}
        </span>
      ))}
    </>
  );
}
