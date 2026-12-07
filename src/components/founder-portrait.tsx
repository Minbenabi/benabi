import { GeometricPattern } from "./brand";

/** Founder's real photo (from the CMS) or a neutral monogram — never an AI-generated face. */
export function FounderPortrait({ name, photoUrl, caption = "Pendidik · Penyelidik · Inovator Pendidikan Digital", id = "geo-portrait" }: {
  name: string;
  photoUrl: string | null;
  caption?: string;
  id?: string;
}) {
  return (
    <figure className="relative mx-auto max-w-sm">
      <div className="absolute -inset-3 rounded-t-[999px] rounded-b-3xl border border-gold/40" aria-hidden />
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-2xl bg-emerald-deep">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
        ) : (
          <div className="relative flex h-full flex-col items-center justify-center text-center text-ivory">
            <GeometricPattern id={id} className="text-gold opacity-[0.12]" />
            <span className="relative font-serif text-7xl text-gold">AM</span>
            <span className="relative mt-3 text-[0.65rem] tracking-[0.25em] text-ivory/60 uppercase">Gambar pengasas akan dimuat naik</span>
          </div>
        )}
      </div>
      <figcaption className="relative mt-7 text-center">
        <p className="font-serif text-2xl">{name}</p>
        {caption && <p className="mt-1 text-sm text-muted">{caption}</p>}
      </figcaption>
    </figure>
  );
}
