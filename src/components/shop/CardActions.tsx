"use client";

import Link from "next/link";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { displayName, hasSizes, packSize, sizeLabel } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { HeartIcon } from "../ui/Icons";

/**
 * "Buy now" and "Add to wishlist" under a product in the shop. Buy now opens the checkout at the size and price the
 * card shows. A minis pack first needs its perfumes, so its button leads to the picker on its page.
 * One above the other on a narrow card (two to a row on a phone), side by side on a wide one.
 */
export function CardActions({ product: p }: { product: Product }) {
  const { openCheckout, toggleWish, isWished } = useStore();
  const name = displayName(p);
  const saved = isWished(p.id);
  const soldOut = p.stock_qty <= 0;
  const button = "btn btn-sm w-full !gap-2 !px-2 !tracking-[0.16em]";

  const buy = () => {
    const shown = hasSizes(p) ? p.size_options.findIndex((o) => o.price_aed === p.price_aed) : 0;
    openCheckout(p, Math.max(0, shown));
  };

  return (
    <div className="@container mt-auto pt-5">
      <div className="grid gap-2 @[17rem]:grid-cols-2">
        {soldOut ? (
          <button type="button" disabled className={clsx(button, "btn-primary")}>Sold out</button>
        ) : packSize(p) ? (
          <Link href={`/product/${p.slug}#pack-${p.id}`} aria-label={`Choose the perfumes for ${name}`} className={clsx(button, "btn-primary")}>Choose scents</Link>
        ) : (
          <button type="button" onClick={buy} aria-label={`Buy ${[name, sizeLabel(p)].filter(Boolean).join(", ")} now`} className={clsx(button, "btn-primary")}>Buy now</button>
        )}
        <button
          type="button"
          onClick={() => toggleWish(p)}
          aria-label={saved ? `${name} is saved. Remove it from your wishlist` : `Add ${name} to wishlist`}
          className={clsx(button, "btn-outline", saved && "!border-burgundy/40 !text-burgundy hover:!text-paper focus-visible:!text-paper")}
        >
          <HeartIcon size={14} filled={saved} className="shrink-0" />
          {saved ? "Saved" : <>Add to wishlist</>}
        </button>
      </div>
    </div>
  );
}
