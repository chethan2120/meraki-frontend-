/** A slow ribbon of the notes found in the perfumes, set in Didone italics. Decorative. */
export function NotesMarquee({ notes }: { notes: string[] }) {
  if (!notes.length) return null;
  const row = [...notes, ...notes];
  return (
    <div aria-hidden className="relative overflow-hidden border-y border-line py-7 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
      <div className="flex w-max animate-marquee items-center [animation-duration:70s] hover:[animation-play-state:paused]">
        {row.map((n, i) => (
          <span key={i} className="flex items-center">
            <span className="px-9 font-display text-[1.8rem] italic leading-none text-ink-soft/75 md:text-[2.3rem]">{n}</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-gold/70" />
          </span>
        ))}
      </div>
    </div>
  );
}
