"use client";

import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { displayName, priceLabel, productType, sizeLabel } from "@/lib/catalog";
import { hasLook, lookFor } from "@/lib/data/style";
import { SmartImage, imageExists, imageRatio } from "../ui/SmartImage";
import { WishHeart } from "./WishHeart";

/**
 * A product, gallery style. The photograph sits in a fixed frame (4:5 unless told otherwise), so
 * nothing moves while it loads, over a pale ground of its own colour. On hover or keyboard focus
 * the photo eases in a touch and the second photo develops over it; that second photo is only
 * fetched once the card is first pointed at, so a grid of cards loads one picture each.
 * Below: the name set like the label, the pack, the size and family beside the price (on a phone,
 * above it), then the Signature and Sold out marks. The marks stay off the photograph: on a narrow
 * card any corner of the frame is over the bottle, and they would hide its cap.
 * The hover is CSS, so the pointer costs no script.
 */

/** The shape an aspect class gives: "aspect-[4/5]" is 0.8, "aspect-square" is 1. */
const frameShape = (ratio: string) => {
  const m = /aspect-\[(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\]/.exec(ratio);
  return m ? +m[1] / +m[2] : ratio.includes("aspect-square") ? 1 : 0.8;
};

/**
 * `sizes` gives the card's width; a photo wider than the frame (a square one in a 4:5 card) is drawn
 * wider than that, by the ratio of the two shapes. Each width is scaled by that much, so the browser
 * fetches a file sharp enough for the drawn photo. Widths in media conditions are left alone.
 */
const widen = (sizes: string, by: number) =>
  by <= 1.01 ? sizes : sizes.replace(/(\d+(?:\.\d+)?)(vw|px)(?=\s*(?:,|$))/g, (_, n: string, unit: string) => `${Math.round(+n * by)}${unit}`);

export function ProductCard({
  product: p, priority, className, sizes = "(max-width: 640px) 70vw, (max-width: 1024px) 40vw, 24vw", ratio = "aspect-[4/5]",
}: { product: Product; priority?: boolean; className?: string; sizes?: string; ratio?: string }) {
  const [warm, setWarm] = useState(false);
  const second = p.image_urls.find((u, i) => i > 0 && u !== p.image_url && imageExists(u));
  const soldOut = p.stock_qty <= 0;
  const size = sizeLabel(p);
  const look = lookFor(p.slug);
  const perfume = productType(p) === "perfume";
  const meta = [size, p.family ?? (p.shop_line ? p.category : null)].filter(Boolean).join(" · ");
  const wake = () => setWarm(true);
  const drawn = widen(sizes, Math.max(1, (imageRatio(p.image_url) ?? 1) / frameShape(ratio)));

  return (
    <article className={clsx("group relative", className)} onPointerEnter={wake} onFocus={wake}>
      <Link href={`/product/${p.slug}`} className="block" aria-label={`${displayName(p)}, ${priceLabel(p)}${soldOut ? ", sold out" : ""}`}>
        <div className={clsx("relative overflow-hidden bg-porcelain", ratio)}>
          <div
            className={clsx(
              "absolute inset-0 transition-transform duration-[1200ms] ease-[var(--ease-lux)] group-hover:scale-[1.04] group-has-[:focus-visible]:scale-[1.04]",
              soldOut && "grayscale-[40%]",
            )}
          >
            <SmartImage src={p.image_url} alt={displayName(p)} sizes={drawn} priority={priority} tone={look.tint} className="h-full w-full" />
          </div>
          {second && warm && (
            <div className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-[var(--ease-soft)] group-hover:opacity-100 group-has-[:focus-visible]:opacity-100">
              <SmartImage src={second} alt="" sizes={drawn} tone={look.tint} className="h-full w-full" />
            </div>
          )}
          {/* a hairline keeps pale photos from melting into the page */}
          <span aria-hidden className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-ink/[0.06]" />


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
          {(p.featured_signature || soldOut) && (
            <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.58rem] font-bold uppercase tracking-[0.24em]">
              {p.featured_signature && (
                <span className="inline-flex items-center gap-1.5 text-gold-deep">
                  <span aria-hidden className="stripes h-2 w-3 [--stripe:2px]" />
                  Signature
                </span>
              )}
              {soldOut && <span className="text-burgundy">Sold out</span>}
            </p>
          )}
        </div>
      </Link>
      <WishHeart product={p} className="absolute right-3 top-3 h-10 w-10" />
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
