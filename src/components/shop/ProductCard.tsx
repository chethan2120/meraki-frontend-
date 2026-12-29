"use client";

import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { displayName, otherSizes, priceLabel, productType, sizeLabel } from "@/lib/catalog";
import { hasLook, lookFor } from "@/lib/data/style";
import { SmartImage, imageExists, imageRatio } from "../ui/SmartImage";
import { CardActions } from "./CardActions";
import { WishHeart } from "./WishHeart";

/**
 * A product, gallery style. The photograph sits in a fixed frame (4:5 unless told otherwise), so
 * nothing moves while it loads, over a pale ground of its own colour. Every photo shows its product
 * whole and at the same scale (see CardPhoto), so the bottles in a grid line up at one size, caps and all.
 * On hover or keyboard focus the photo eases in a touch (3%, which keeps in view the caps that sit
 * just below the top of a card the photo fills) and the second photo develops over it; that
 * second photo is only fetched once the card is first pointed at, so a grid of cards loads one
 * picture each.
 * Below: the name set like the label, the pack, the size and family beside the price (on a phone,
 * above it), then the Signature, other sizes and Sold out marks. The marks stay off the photograph:
 * on a narrow card any corner of the frame is over the bottle, and they would hide its cap.
 * The hover is CSS, so the pointer costs no script.
 */

/** The shape an aspect class gives: "aspect-[4/5]" is 0.8, "aspect-square" is 1. */
const frameShape = (ratio: string) => {
  const m = /aspect-\[(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\]/.exec(ratio);
  return m ? +m[1] / +m[2] : ratio.includes("aspect-square") ? 1 : 0.8;
};

/** The most a wide photo may lose at each side to fill its card (backdrop beside a bottle that stands
 *  in the middle). A tall photo is never cut: caps and the front row of a pack sit near its edges. */
const FILL_SIDE = 0.125;
/** Bands this narrow beside a tall photo take the card's own ground, not a blurred copy. */
const PLAIN_BAND = 0.04;

/** `sizes` for a picture drawn `k` times wider than its box: each width in it grows by `k`. */
function widen(sizes: string, k: number) {
  if (k <= 1.01) return sizes;
  return sizes
    .split(",")
    .map((part) => part.replace(/(\d+(?:\.\d+)?)(vw|px)\s*$/, (_, n: string, unit: string) => `${unit === "px" ? Math.ceil(+n * k) : +(+n * k).toFixed(1)}${unit}`))
    .join(",");
}

/**
 * A product photo at one scale on every card, sharp to its edges.
 * A wide photo close to the card's shape fills it: a square perfume shot in a 4:5 card loses a strip
 * of backdrop at each side, and the bottle, standing in the middle, shows whole from cap to base. It is
 * drawn wider than the card then, so `sizes` asks for that width.
 * Any other photo is fitted whole. Narrow bands beside a tall photo (a 3:4 pack of minis on its cream
 * backdrop) take the card's own ground; other bands a copy of the photo, enlarged and blurred, so its
 * colours carry on (the same file: no second download). Either way the photo's edge melts into them.
 * A photo whose shape is not known here (a backend URL, until it is scanned) is fitted the same way,
 * without the melted edge.
 */
function CardPhoto({ src, alt, sizes, priority, tone, frame }: {
  src: string; alt: string; sizes: string; priority?: boolean; tone?: string; frame: number;
}) {
  const r = imageRatio(src);
  if (r != null && r >= frame && (1 - frame / r) / 2 <= FILL_SIDE) {
    return (
      <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: tone ?? "var(--color-champagne)" }}>
        <SmartImage src={src} alt={alt} sizes={widen(sizes, r / frame)} priority={priority} tone="transparent" className="h-full w-full" />
      </div>
    );
  }
  // the photo's box as a share of the frame: full width (bands above and below) or full height (bands at the sides)
  const fit = r == null ? null : r >= frame ? { w: 1, h: frame / r } : { w: r / frame, h: 1 };
  const banded = !fit || fit.w < 0.99 || fit.h < 0.99;
  const plain = !!fit && fit.h === 1 && (1 - fit.w) / 2 <= PLAIN_BAND;
  // a short melt: the caps of the closest-cropped photos sit 3% below their top edge
  const melt = fit && banded
    ? fit.h < 1
      ? "linear-gradient(180deg, transparent 0, #000 2.5%, #000 97.5%, transparent 100%)"
      : "linear-gradient(90deg, transparent 0, #000 4%, #000 96%, transparent 100%)"
    : undefined;
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: tone ?? "var(--color-champagne)" }}>
      {banded && !plain && imageExists(src) && (
        <Image src={src} alt="" aria-hidden fill sizes={sizes} className="img-develop scale-125 object-cover opacity-90 blur-xl saturate-[1.08]" />
      )}
      <div
        className="absolute"
        style={fit
          ? { width: `${fit.w * 100}%`, height: `${fit.h * 100}%`, left: `${(1 - fit.w) * 50}%`, top: `${(1 - fit.h) * 50}%`, maskImage: melt, WebkitMaskImage: melt }
          : { inset: 0 }}
      >
        <SmartImage src={src} alt={alt} sizes={sizes} priority={priority} tone="transparent" className="h-full w-full" imgClassName={fit ? undefined : "!object-contain"} />
      </div>
    </div>
  );
}

/**
 * What a perfume smells like, in a few words, for the card's hover label: one note from the top,
 * the heart and the base, or the "Vibe" words of its description when it has no notes (DVYN's
 * notes are mood words, so it uses them as its vibe).
 */
function scentWords(p: Product): { label: string; words: string[] } | null {
  const notes = [p.notes_top[0], p.notes_heart[0], p.notes_base[0]].filter(Boolean) as string[];
  if (notes.length && p.slug !== "sunshine-in-a-bottle") return { label: "Notes", words: notes };
  const vibe = p.short_description.match(/Vibe:\s*(.+?)(?:\s+Best For:|$)/i)?.[1].split("•").map((w) => w.trim()).filter(Boolean);
  return vibe?.length ? { label: "Vibe", words: vibe.slice(0, 3) } : null;
}

/** `actions` puts "Buy now" and "Add to wishlist" under the product (the shop's grids), level across each row. */
export function ProductCard({
  product: p, priority, className, sizes = "(max-width: 640px) 70vw, (max-width: 1024px) 40vw, 24vw", ratio = "aspect-[4/5]", actions = false,
}: { product: Product; priority?: boolean; className?: string; sizes?: string; ratio?: string; actions?: boolean }) {
  const [warm, setWarm] = useState(false);
  const second = p.image_urls.find((u, i) => i > 0 && u !== p.image_url && imageExists(u));
  const soldOut = p.stock_qty <= 0;
  const size = sizeLabel(p);
  const look = lookFor(p.slug);
  const perfume = productType(p) === "perfume";
  const meta = [size, p.family ?? (p.shop_line ? p.category : null)].filter(Boolean).join(" · ");
  const also = otherSizes(p);
  const wake = () => setWarm(true);
  const frame = frameShape(ratio);
  const scent = perfume ? scentWords(p) : null;

  return (
    <article className={clsx("group relative", actions && "flex h-full flex-col", className)} onPointerEnter={wake} onFocus={wake}>
      <Link href={`/product/${p.slug}`} className="block" aria-label={`${displayName(p)}, ${[size, priceLabel(p)].filter(Boolean).join(", ")}${also ? `, ${also.toLowerCase()}` : ""}${soldOut ? ", sold out" : ""}`}>
        <div className={clsx("relative overflow-hidden bg-porcelain", ratio)}>
          <div
            className={clsx(
              "absolute inset-0 transition-transform duration-[1200ms] ease-[var(--ease-lux)] group-hover:scale-[1.03] group-has-[:focus-visible]:scale-[1.03]",
              soldOut && "grayscale-[40%]",
            )}
          >
            <CardPhoto src={p.image_url} alt={displayName(p)} sizes={sizes} priority={priority} tone={look.tint} frame={frame} />
          </div>
          {second && warm && (
            <div className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-[var(--ease-soft)] group-hover:opacity-100 group-has-[:focus-visible]:opacity-100">
              <CardPhoto src={second} alt="" sizes={sizes} tone={look.tint} frame={frame} />
            </div>
          )}
          {/* a hairline keeps pale photos from melting into the page */}
          <span aria-hidden className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-ink/[0.06]" />

          {/* on pointer devices, the scent rises into view in the perfume's own colour */}
          {scent && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-3 opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-lux)] group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:hover)]:block"
            >
              <div className="px-4 py-3 text-paper shadow-[0_14px_30px_-14px_rgb(0_0_0/0.5)]" style={{ backgroundColor: look.mood }}>
                <p className="text-[0.55rem] font-semibold uppercase tracking-[0.28em] opacity-75">{scent.label}</p>
                <p className="mt-1 font-display text-[1rem] italic leading-snug">{scent.words.join(" · ")}</p>
              </div>
            </div>
          )}


          {/* a hairline that draws along the foot of the photo */}
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-ink transition-transform duration-700 ease-[var(--ease-curtain)] group-hover:scale-x-100 group-has-[:focus-visible]:scale-x-100"
          />
        </div>

        <div className="mt-4 sm:mt-5">
          <h3 className="name-caps text-[0.95rem] transition-colors duration-500 group-hover:text-burgundy sm:text-[1.02rem]">{p.name}</h3>
          {p.pack_label && <p className="mt-1 text-[0.6rem] font-bold uppercase tracking-[0.24em] text-gold-deep">{p.pack_label}</p>}
          <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
            <p className="flex min-w-0 items-center gap-2 text-[0.78rem] leading-snug text-muted">
              {perfume && hasLook(p.slug) && <span aria-hidden className="h-2 w-2 shrink-0 self-center rounded-full ring-1 ring-black/10" style={{ backgroundColor: look.bow }} />}
              <span className="sm:truncate">{meta}</span>
            </p>
            <p className="shrink-0 text-[0.9rem] font-semibold tabular-nums text-ink">{priceLabel(p)}</p>
          </div>
          {(p.featured_signature || also || soldOut) && (
            <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.58rem] font-bold uppercase tracking-[0.24em]">
              {p.featured_signature && (
                <span className="inline-flex items-center gap-1.5 text-gold-deep">
                  <span aria-hidden className="stripes h-2 w-3 [--stripe:2px]" />
                  Signature
                </span>
              )}
              {also && <span className="text-muted">{also}</span>}
              {soldOut && <span className="text-burgundy">Sold out</span>}
            </p>
          )}
        </div>
      </Link>
      <WishHeart product={p} className="absolute right-3 top-3 h-10 w-10" />
      {actions && <CardActions product={p} />}
    </article>
  );
}

export function ProductCardSkeleton({ ratio = "aspect-[4/5]" }: { ratio?: string }) {
  return (
    <div>
      <div className={clsx("skeleton", ratio)} />
      <div className="skeleton mt-5 h-4 w-2/3" />
      <div className="skeleton mt-2 h-3 w-1/3" />
    </div>
  );
}
