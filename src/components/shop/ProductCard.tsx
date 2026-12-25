"use client";

import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { displayName, otherSizes, priceLabel, productType, sizeLabel } from "@/lib/catalog";
import { hasLook, lookFor } from "@/lib/data/style";
import { SmartImage, imageExists, imageRatio } from "../ui/SmartImage";
import { WishHeart } from "./WishHeart";

/**
 * A product, gallery style. The photograph sits in a fixed frame (4:5 unless told otherwise), so
 * nothing moves while it loads, over a pale ground of its own colour. Every photo is shown whole and
 * at the same scale (see CardPhoto), so the bottles in a grid line up at one size, caps and all.
 * On hover or keyboard focus the photo eases in a touch and the second photo develops over it; that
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

/**
 * A product photo, whole, at one scale on every card. The photo is fitted inside the frame, never
 * cropped. Where its shape differs from the frame's (a square perfume shot in a 4:5 card, a 3:4 pack
 * of minis), the space left is filled with the same photo, enlarged and blurred, and the photo's edge
 * melts into it. So each bottle shows with its cap, at the same size, with the same room around it.
 * The blurred copy asks for the same `sizes`, so it is the same file: no second download.
 * A photo whose shape is not known here (a backend URL, until it is scanned) is fitted the same way,
 * without the melted edge.
 */
function CardPhoto({ src, alt, sizes, priority, tone, frame }: {
  src: string; alt: string; sizes: string; priority?: boolean; tone?: string; frame: number;
}) {
  const r = imageRatio(src);
  // the photo's box as a share of the frame: full width (bands above and below) or full height (bands at the sides)
  const fit = r == null ? null : r >= frame ? { w: 1, h: frame / r } : { w: r / frame, h: 1 };
  const banded = !fit || fit.w < 0.99 || fit.h < 0.99;
  // a short melt: the caps of the closest-cropped photos sit 3% below their top edge
  const melt = fit && banded
    ? fit.h < 1
      ? "linear-gradient(180deg, transparent 0, #000 2.5%, #000 97.5%, transparent 100%)"
      : "linear-gradient(90deg, transparent 0, #000 4%, #000 96%, transparent 100%)"
    : undefined;
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: tone ?? "var(--color-champagne)" }}>
      {banded && imageExists(src) && (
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
  const also = otherSizes(p);
  const wake = () => setWarm(true);
  const frame = frameShape(ratio);

  return (
    <article className={clsx("group relative", className)} onPointerEnter={wake} onFocus={wake}>
      <Link href={`/product/${p.slug}`} className="block" aria-label={`${displayName(p)}, ${[size, priceLabel(p)].filter(Boolean).join(", ")}${also ? `, ${also.toLowerCase()}` : ""}${soldOut ? ", sold out" : ""}`}>
        <div className={clsx("relative overflow-hidden bg-porcelain", ratio)}>
          <div
            className={clsx(
              "absolute inset-0 transition-transform duration-[1200ms] ease-[var(--ease-lux)] group-hover:scale-[1.04] group-has-[:focus-visible]:scale-[1.04]",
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
