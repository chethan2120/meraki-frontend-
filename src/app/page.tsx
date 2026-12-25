import type { Metadata } from "next";
import { getCategoryTiles, getHomepageMedia, getProducts } from "@/lib/api";
import { byType, filterProducts, formatPrice, lowestPrice, parseShopQuery, perfumesFor, priceLabel, signaturePicks, sizeLabel, sortProducts } from "@/lib/catalog";
import { reels } from "@/lib/data/site";
import { HeroCampaign } from "@/components/home/HeroCampaign";
import { heroScenes } from "@/lib/data/hero";
import { NotesMarquee } from "@/components/home/NotesMarquee";
import { CategoryTiles, type TileView } from "@/components/home/CategoryTiles";
import { PerfumeShowcase } from "@/components/home/PerfumeShowcase";
import { HimHer } from "@/components/home/HimHer";
import { Reels, type Reel } from "@/components/home/Reels";
import { OfferBanner } from "@/components/home/OfferBanner";
import { MinisSection } from "@/components/home/MinisSection";
import { SoapCandle } from "@/components/home/SoapCandle";
import { HampersHome } from "@/components/home/HampersHome";
import { StorySection } from "@/components/home/StorySection";
import { Faq } from "@/components/home/Faq";
import { Promises } from "@/components/home/Promises";
import { Reviews } from "@/components/home/Reviews";
import { getReviews } from "@/lib/data/reviews";

export const metadata: Metadata = {
  title: { absolute: "Meraki Blends | Perfume, Minis and Gift Hampers" },
  description:
    "Eau de parfum for him and for her, 10 ml minis and gift hampers from Meraki Blends, Nagpur. Delivery across India, with cash on delivery available.",
};

export default async function HomePage() {
  const [products, tiles, media] = await Promise.all([getProducts(), getCategoryTiles(), getHomepageMedia()]);

  const reviews = await getReviews(); // none until the client confirms real ones: the section then renders nothing
  const perfumes = byType(products, "perfume");
  const men = perfumesFor(products, "men");
  const women = perfumesFor(products, "women");
  const soaps = byType(products, "soaps");
  const candles = byType(products, "candles");
  const minis = byType(products, "minis");

  // Live count for each admin tile: by its shop filter, its hand-picked list, or "On request" for anchors.
  const tileViews: TileView[] = tiles.map((t) => {
    let count = "On request";
    if (t.kind === "product_list") {
      const n = products.filter((p) => p.homepage_category_tile_id === t.id).length;
      count = `${n} product${n === 1 ? "" : "s"}`;
    } else if (t.kind === "shop_filter") {
      const n = filterProducts(products, parseShopQuery(new URLSearchParams(t.href.split("?")[1] ?? ""))).length;
      count = `${n} product${n === 1 ? "" : "s"}`;
    }
    return { id: t.id, label: t.label, href: t.href, image: t.image_url, count };
  });

  // Soaps and candles are off the website for now (LIVE_TYPES in catalog.ts), so their section
  // shows only if those lines come back; the sections after it are numbered on from what is shown.
  const homeGoods = soaps.length > 0 || candles.length > 0;
  let num = 4; // 01 to 04 come before it
  const next = () => String(++num).padStart(2, "0");
  const idx = { home: homeGoods ? next() : "", hampers: next(), story: next(), faq: next(), promises: next() };

  const pick = (list: typeof products, flag: "featured_soaps" | "featured_candles", n = 4) => {
    const f = list.filter((p) => p[flag]);
    return [...f, ...list.filter((p) => !p[flag])].slice(0, n);
  };

  const notes = Array.from(
    new Set(
      perfumes
        .filter((p) => p.slug !== "sunshine-in-a-bottle") // DVYN's "notes" are mood words (brief, part 6)
        .flatMap((p) => [...p.notes_top, ...p.notes_heart, ...p.notes_base])
        .filter((n) => !/^(aromatic|floral|woody|woods|citrus)$/i.test(n)),
    ),
  );

  // Each reel's size and price come from its product ("50 ml · ₹799"); the film links to the story.
  const reelViews: Reel[] = reels.map((r) => {
    const p = r.slug ? products.find((x) => x.slug === r.slug) : undefined;
    return { ...r, meta: p ? [sizeLabel(p), priceLabel(p)].filter(Boolean).join(" · ") : "Our story" };
  });

  return (
    <>
      <HeroCampaign scenes={heroScenes(products)} />
      <div className="pt-10 md:pt-14"><NotesMarquee notes={notes} /></div>
      <CategoryTiles tiles={tileViews} />
      <PerfumeShowcase
        from={formatPrice(lowestPrice(perfumes))}
        lists={{ signature: signaturePicks(products), men: sortProducts(men, "featured"), women: sortProducts(women, "featured") }}
      />
      <HimHer
        items={[
          { key: "men", label: "For him", href: "/shop?collection=men", image: "/images/editorial/midnight-saffron.webp", meta: `${men.length} perfumes, from ${formatPrice(lowestPrice(men))}` },
          { key: "women", label: "For her", href: "/shop?collection=women", image: "/images/editorial/scarlet.webp", meta: `${women.length} perfumes, from ${formatPrice(lowestPrice(women))}` },
        ]}
      />
      <Reels reels={reelViews} />
      <OfferBanner image={media.offer_top} />
      <MinisSection minis={minis} />
      {homeGoods && <SoapCandle soaps={pick(soaps, "featured_soaps")} candles={pick(candles, "featured_candles")} soapCount={soaps.length} candleCount={candles.length} index={idx.home} />}
      <HampersHome index={idx.hampers} />
      <StorySection video={media.story_video} index={idx.story} />
      <Reviews reviews={reviews} />
      <Faq index={idx.faq} />
      <Promises index={idx.promises} />
    </>
  );
}
