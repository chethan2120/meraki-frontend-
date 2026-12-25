import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import clsx from "clsx";
import { getProducts } from "@/lib/api";
import { byType, isLiveType, skinSlug, SKIN_OPTIONS } from "@/lib/catalog";
import { PageHero } from "@/components/ui/PageHero";
import { SmartImage } from "@/components/ui/SmartImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ImageReveal, Parallax } from "@/components/motion/Parallax";
import { ProductCard } from "@/components/shop/ProductCard";
import { SkinIndex, type SkinRow } from "@/components/brand/SkinIndex";
import { ArrowRight } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: { absolute: "Luxury Soaps & Scented Candles — Meraki Blends" },
  description:
    "Meraki Blends luxury soaps and scented candles — crafted to complement our fragrances. Skin-friendly oils, subtle lasting notes, and premium gift-ready packaging. Shop online across India.",
};

const expect = [
  { label: "Scent", title: "Aligned with our perfumes", text: "Profiles chosen to pair with or echo our perfumes, so your bath and your signature scent feel like one." },
  { label: "Feel", title: "Rich lather, gentle cleanse", text: "Clean without the stripped, squeaky feeling. Made for every day, and for sensitive routines." },
  { label: "Gift-ready", title: "Shelf presence", text: "Packed to match the rest of Meraki, beside a bottle or on its own." },
];

export default async function SoapsPage() {
  // soaps and candles are off the website for now (LIVE_TYPES in catalog.ts): old links go to the shop
  if (!isLiveType("soaps") && !isLiveType("candles")) redirect("/shop");
  const all = await getProducts();
  const soaps = byType(all, "soaps");
  const featured = soaps.filter((p) => p.featured_soaps);
  const ordered = [...featured, ...soaps.filter((p) => !p.featured_soaps)];
  const picks = ordered.slice(0, 4);

  // the skin types with live counts; each shows a photo of a soap made for it
  const skins: SkinRow[] = SKIN_OPTIONS.map((o) => {
    const list = ordered.filter((p) => skinSlug(p) === o.value);
    return { value: o.value, label: o.label, count: list.length, image: list[0]?.image_url ?? null };
  }).filter((o) => o.count > 0);

  return (
    <>
      <PageHero
        page="soaps"
        look="cover"
        flip
        eyebrow="Handmade soap"
        title="Same house, *new ritual*"
        intro="Our soaps are made to sit beside the perfumes you already love, with clean bases, skin-friendly oils and notes that stay soft on the skin."
        actions={
          <>
            <Link href="/shop?type=soaps" className="btn btn-primary">Shop soaps <ArrowRight size={14} /></Link>
            <Link href="/shop?type=candles" className="btn btn-outline">Shop candles</Link>
          </>
        }
      />

      {/* 01 · What to expect */}
      <section className="container-lux py-24 md:py-36">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <div className="frame-marks">
              <ImageReveal className="relative aspect-[4/5] overflow-hidden">
                <Parallax speed={0.05} className="absolute inset-[-6%_0]">
                  <SmartImage src="/images/tiles/soaps.webp" alt="Bars of ALSI BAR handmade soap with flax seeds" sizes="(max-width: 1024px) 90vw, 40vw" className="h-full w-full" />
                </Parallax>
              </ImageReveal>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:pt-6">
            <SectionHeading index="01" eyebrow="What to expect" title="Made for skin and *senses*" />
            <ol className="mt-14 border-t border-line-strong">
              {expect.map((e, i) => (
                <Reveal as="li" key={e.label} delay={i * 0.08} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-line py-9 sm:grid-cols-[4.5rem_1fr] md:py-11">
                  <span aria-hidden className="font-display text-[1.6rem] italic leading-none text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="eyebrow">{e.label}</p>
                    <h3 className="display t-3 mt-4">{e.title}</h3>
                    <p className="mt-3 max-w-md text-ink-soft">{e.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 02 · Find yours */}
      <section className="border-y border-line bg-porcelain py-24 md:py-36">
        <div className="container-lux">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <SectionHeading index="02" eyebrow="Find yours" title="By skin *type*" size="t-1" className="lg:col-span-7" />
            <Reveal delay={0.15} className="lg:col-span-4 lg:col-start-9 lg:pb-3">
              <p className="lead">Every bar says which skin it suits. Start with yours.</p>
            </Reveal>
          </div>
          <div className="mt-16 md:mt-20">
            <SkinIndex rows={skins} />
          </div>
        </div>
      </section>

      {/* 03 · From the range */}
      <section className="container-lux py-24 md:py-36">
        <SectionHeading
          index="03"
          eyebrow="From the range"
          title="A few to *start with*"
          action={<Link href="/shop?type=soaps" className="link-lux">See all {soaps.length} soaps <ArrowRight size={14} /></Link>}
        />
        <Stagger className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:mt-16 md:gap-x-6 lg:grid-cols-4" gap={0.1}>
          {picks.map((p, i) => (
            <StaggerItem key={p.id} className={clsx(i % 2 === 1 && "lg:mt-16")}>
              <ProductCard product={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </>
  );
}
