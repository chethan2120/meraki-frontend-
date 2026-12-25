import type { Metadata } from "next";
import { Suspense } from "react";
import { parseShopQuery } from "@/lib/catalog";
import { ShopView } from "@/components/shop/ShopView";
import { ShopHampers } from "@/components/shop/ShopHampers";
import { ProductCardSkeleton } from "@/components/shop/ProductCard";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const q = parseShopQuery(await searchParams);
  const only = q.collection.length === 1 ? q.collection[0] : null;
  if (only === "men")
    return {
      title: { absolute: "Men's Perfumes — Shop Online" },
      // Part 6: claim to confirm with client ("Free delivery pan-India"; shipping is ₹80 today)
      description: "Shop Meraki Blends men's colognes and perfumes online. Rich oud, spicy, and fresh fragrances crafted in India. Free delivery pan-India.",
    };
  if (only === "women")
    return {
      title: { absolute: "Women's Perfumes — Shop Online" },
      // Part 6: claim to confirm with client ("Free delivery pan-India"; shipping is ₹80 today)
      description: "Shop Meraki Blends women's perfumes online. Long-lasting floral, oud, and fresh fragrances crafted in India. Free delivery pan-India.",
    };
  return {
    title: { absolute: "Shop Luxury Perfumes Online" },
    // Part 6: claim to confirm with client ("free pan-India delivery"; shipping is ₹80 today)
    description: "Shop all Meraki Blends luxury perfumes online. Women's, men's, and unisex fragrances — oud, floral, fresh, and gourmand. Crafted in India with free pan-India delivery.",
  };
}

/** Shown while the shop reads its filters: the masthead's outline, then the first cards. */
function ShopFallback() {
  return (
    <div className="container-lux pt-8 md:pt-12">
      <div className="skeleton h-2.5 w-36" />
      <div className="skeleton mt-10 h-[clamp(2.5rem,5.6vw,5.6rem)] w-2/3 max-w-xl md:mt-14" />
      <div className="mt-10 border-b border-line md:mt-14" />
      <p className="pt-8 text-[0.64rem] font-semibold uppercase tracking-[0.26em] text-muted lg:pt-10">Loading products…</p>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-7 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <>
      <Suspense fallback={<ShopFallback />}>
        <ShopView />
      </Suspense>
      <ShopHampers />
    </>
  );
}
