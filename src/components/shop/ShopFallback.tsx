import { ProductCardSkeleton } from "./ProductCard";

/**
 * Shown while the shop loads or reads its filters: the masthead's outline, then the first cards.
 * The shop page uses it inside its Suspense boundary, and `app/shop/(all)/loading.tsx` shows it at once
 * when a visitor clicks through to the shop.
 */
export function ShopFallback() {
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
