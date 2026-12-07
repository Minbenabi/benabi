import { CORE_CHARACTERS } from "@/lib/comics/canon";
import { GeometricPattern } from "@/components/brand";

/**
 * Public family cards. Shows only fictional name and canonical age.
 * Official illustrations appear here only after founder approval and
 * publication permission (then from /public/comics/…). Until then: monogram frame.
 */
export function FamilyGrid({ detailed = false }: { detailed?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {CORE_CHARACTERS.map((c) => (
        <li key={c.characterId} className="group">
          <div className="relative flex aspect-[3/4] items-end overflow-hidden rounded-t-[999px] rounded-b-2xl bg-emerald-deep p-5 text-ivory">
            <GeometricPattern id={`geo-fam-${c.characterId}`} className="text-gold opacity-[0.1]" />
            <span className="absolute inset-0 flex items-center justify-center font-serif text-6xl text-gold/80">{c.nickname.charAt(0)}</span>
            <span className="relative text-[0.6rem] tracking-[0.2em] text-ivory/55 uppercase">Ilustrasi rasmi akan datang</span>
          </div>
          <p className="mt-4 font-serif text-2xl">{c.nickname}</p>
          <p className="text-sm text-muted">{c.characterId === "baba" || c.characterId === "mama" ? `${c.name} · ` : ""}{c.canonicalAge} tahun</p>
          {detailed && <p className="mt-2 text-sm text-muted">{c.roleMs}</p>}
        </li>
      ))}
    </ul>
  );
}
