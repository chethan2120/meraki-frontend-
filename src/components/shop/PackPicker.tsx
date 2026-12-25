"use client";

import clsx from "clsx";
import type { PackScent, Product } from "@/lib/types";
import { hasLook, lookFor } from "@/lib/data/style";

/** The buyer's choice for a minis pack: product id → number of bottles of it. */
export type PackChoice = Record<string, number>;

export const packCount = (choice: PackChoice) => Object.values(choice).reduce((a, b) => a + b, 0);

/** The choice as order lines, in catalogue order (Order.pack_scents). */
export function packLines(choice: PackChoice, perfumes: Product[]): PackScent[] {
  return perfumes.filter((p) => (choice[p.id] ?? 0) > 0).map((p) => ({ product_id: p.id, name: p.name, qty: choice[p.id] }));
}

/** "2 × SCARLET, OSM, RYDR" */
export const packText = (lines: PackScent[]) => lines.map((l) => (l.qty > 1 ? `${l.qty} × ${l.name}` : l.name)).join(", ");

/** Where a pack starts: one of each perfume when the pack holds exactly that many (the pack of 12), else empty. */
export const startingPack = (size: number, perfumes: Product[]): PackChoice =>
  perfumes.length === size ? Object.fromEntries(perfumes.map((p) => [p.id, 1])) : {};

/**
 * Signature perfumes first, then the rest, alternating her and him, so "fill the rest" gives a
 * balanced set: INTENZA, RYDR, ROYALE, OSM… for an empty pack of 4.
 */
function fillOrder(perfumes: Product[]): Product[] {
  const tiers = [perfumes.filter((p) => p.featured_signature), perfumes.filter((p) => !p.featured_signature)];
  return tiers.flatMap((tier) => {
    const her = tier.filter((p) => p.collection === "women");
    const him = tier.filter((p) => p.collection !== "women");
    return Array.from({ length: Math.max(her.length, him.length) }, (_, i) => [her[i], him[i]]).flat().filter((p): p is Product => !!p);
  });
}

/**
 * The perfumes in a minis pack, chosen by the buyer: a two-column list of the perfumes, each with
 * its bow colour and a stepper, so a pack can hold one of each or several of one. The count and a
 * bar of one segment per bottle show how full the pack is; "Fill the rest" completes it with our
 * signature perfumes not yet chosen. The page checks the pack is full before it opens checkout.
 */
export function PackPicker({ size, perfumes, choice, onChange, error, id }: {
  size: number; perfumes: Product[]; choice: PackChoice; onChange: (c: PackChoice) => void; error?: string | null; id: string;
}) {
  const total = packCount(choice);
  const full = total >= size;
  const left = size - total;

  const add = (p: Product) => { if (!full) onChange({ ...choice, [p.id]: (choice[p.id] ?? 0) + 1 }); };
  const remove = (p: Product) => {
    if (!choice[p.id]) return;
    const n = choice[p.id] - 1;
    const next = { ...choice };
    if (n > 0) next[p.id] = n;
    else delete next[p.id];
    onChange(next);
  };
  const fill = () => {
    const next = { ...choice };
    let room = size - packCount(next);
    // distinct perfumes not yet in the pack first; if the pack is larger than what is left, go round again
    const order = fillOrder(perfumes);
    for (let round = 0; room > 0 && round < size; round++) {
      for (const p of order) {
        if (room <= 0) break;
        if (round === 0 && next[p.id]) continue;
        next[p.id] = (next[p.id] ?? 0) + 1;
        room--;
      }
    }
    onChange(next);
  };

  return (
    <fieldset id={id} className="scroll-mt-32" aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="mb-3 flex w-full items-baseline justify-between gap-4">
        <span className="field-label">Choose your {size} perfumes</span>
        <span className="text-[0.72rem] tabular-nums text-muted" aria-live="polite">
          {total} of {size} chosen
        </span>
      </legend>

      {/* how full the pack is: one segment a bottle */}
      <div aria-hidden className="mb-3 flex gap-[3px]">
        {Array.from({ length: size }, (_, i) => (
          <span key={i} className={clsx("h-[3px] flex-1 transition-colors duration-500", i < total ? "bg-ink" : "bg-ink/15")} />
        ))}
      </div>

      <ul className="grid grid-cols-1 gap-1.5 min-[400px]:grid-cols-2">
        {perfumes.map((p) => {
          const n = choice[p.id] ?? 0;
          return (
            <li
              key={p.id}
              className={clsx(
                "flex items-center gap-2 border py-1.5 pl-3 pr-1.5 transition-colors duration-300",
                n ? "border-ink bg-paper" : "border-ink/15 bg-paper/50",
              )}
            >
              {hasLook(p.slug) && <span aria-hidden className="h-2 w-2 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: lookFor(p.slug).bow }} />}
              <span className="name-caps min-w-0 flex-1 text-[0.68rem] leading-tight tracking-[0.08em]">{p.name}</span>
              <button
                type="button"
                onClick={() => remove(p)}
                // aria-disabled, not disabled: the button keeps keyboard focus when it stops applying
                aria-disabled={!n || undefined}
                aria-label={`One less ${p.name}`}
                className="grid h-8 w-8 shrink-0 place-items-center text-[1rem] leading-none text-ink transition-opacity hover:bg-ink/5 aria-disabled:cursor-default aria-disabled:opacity-25 aria-disabled:hover:bg-transparent"
              >
                <span aria-hidden>−</span>
              </button>
              <span className="w-4 text-center text-[0.82rem] font-semibold tabular-nums text-ink">
                <span aria-hidden>{n}</span>
                <span className="sr-only">{n} in the pack</span>
              </span>
              <button
                type="button"
                onClick={() => add(p)}
                aria-disabled={full || undefined}
                aria-label={`One more ${p.name}`}
                className="grid h-8 w-8 shrink-0 place-items-center text-[1rem] leading-none text-ink transition-opacity hover:bg-ink/5 aria-disabled:cursor-default aria-disabled:opacity-25 aria-disabled:hover:bg-transparent"
              >
                <span aria-hidden>+</span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* left-aligned, so the floating chat and WhatsApp buttons on the right never cover them */}
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="text-[0.75rem] text-muted">{full ? "Your pack is full." : `${left} more to choose. The same perfume can go in more than once.`}</p>
        <div className="flex items-center gap-5">
          {!full && (
            <button type="button" onClick={fill} className="ulink text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gold-deep transition-colors hover:text-ink">
              Fill the rest
            </button>
          )}
          {total > 0 && (
            <button type="button" onClick={() => onChange({})} className="ulink text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink">
              Clear
            </button>
          )}
        </div>
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-3 border-l-2 border-danger pl-3 text-[0.82rem] text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
