import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { getProducts } from "@/lib/api";
import { FAMILY_OPTIONS, byType, familySlug, linksToLiveType, perfumesFor, sortProducts } from "@/lib/catalog";
import { lookFor } from "@/lib/data/style";
import { bulk } from "@/lib/data/site";
import { PageHero } from "@/components/ui/PageHero";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { SmartImage } from "@/components/ui/SmartImage";
import { Reveal } from "@/components/motion/Reveal";
import { ImageReveal, Parallax } from "@/components/motion/Parallax";
import { SplitText } from "@/components/motion/SplitText";
import { ArrowRight } from "@/components/ui/Icons";
import { LegacyHashRedirect, QuizButton } from "@/components/shop/CollectionsClient";

export const metadata: Metadata = {
  title: { absolute: "Perfume Collections — Women's, Men's & Unisex Fragrances" },
  description:
    "Browse Meraki Blends' collections — perfume for women and men in 100 ml and 50 ml, and perfume minis in packs. Oud, floral, fresh and gourmand scents made in India.",
};

const pad = (n: number) => String(n).padStart(2, "0");

type Card = { label: string; href: string; img: string; meta: string };

/** Where each card sits on the 12-column page, and its cut: five cards (with soaps and candles)… */
const LAYOUT5 = [
  { col: "lg:col-span-5", ratio: "aspect-[4/5]" },
  { col: "lg:col-span-6 lg:col-start-7 lg:mt-36", ratio: "aspect-[4/5]" },
  { col: "lg:col-span-4", ratio: "aspect-[3/4]" },
  { col: "lg:col-span-4 lg:mt-24", ratio: "aspect-[3/4]" },
  { col: "lg:col-span-4 lg:mt-12", ratio: "aspect-[3/4]" },
];
/** …or three (him, her, minis) in one staggered row of equal columns, before the bulk orders spread. */
const LAYOUT3 = [
  { col: "lg:col-span-4", ratio: "aspect-[4/5]" },
  { col: "lg:col-span-4 lg:mt-28", ratio: "aspect-[4/5]" },
  { col: "lg:col-span-4 lg:mt-14", ratio: "aspect-[4/5]" },
];

export default async function CollectionsPage() {
  const all = await getProducts();
  const count = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;
  const cards: Card[] = [
    { label: "For him", href: "/shop?collection=men", img: "/images/editorial/midnight-saffron-far.webp", meta: count(perfumesFor(all, "men").length) },
    { label: "For her", href: "/shop?collection=women", img: "/images/editorial/scarlet.webp", meta: count(perfumesFor(all, "women").length) },
    { label: "Minis", href: "/shop?type=minis", img: "/images/products/meraki-perfume-minis-pack-of-12-0.webp", meta: count(byType(all, "minis").length) },
    { label: "Handmade soaps", href: "/shop?type=soaps", img: "/images/tiles/soaps.webp", meta: count(byType(all, "soaps").length) },
    { label: "Candles", href: "/shop?type=candles", img: "/images/products/flower-bouquet-candle-2.webp", meta: count(byType(all, "candles").length) },
  ].filter((c) => linksToLiveType(c.href)); // soaps and candles are off the website for now
  const LAYOUT = cards.length === 3 ? LAYOUT3 : LAYOUT5;
  const company: Card = { label: "Bulk orders", href: "/bulk-orders", img: bulk.image, meta: "For companies" };
  const perfumes = sortProducts(byType(all, "perfume"), "newest");
  const families = FAMILY_OPTIONS.map((f) => ({ ...f, members: perfumes.filter((p) => familySlug(p) === f.value) })).filter((f) => f.members.length);

  return (
    <>
      <LegacyHashRedirect />
      <PageHero
        page="collections"
        look="plate"
        eyebrow="Collections"
        title="Shop by *collection*"
        intro="Perfume for him and for her, and minis in packs you fill. Pick a collection, then narrow it down in the shop."
      />

      {/* All collections */}
      <section className="container-lux mt-20 md:mt-28">
        <Reveal className="mb-12 flex items-end justify-between gap-6 border-b border-line pb-5 md:mb-16">
          <Eyebrow index="01">All collections</Eyebrow>
          <Link href="/shop" className="link-lux !pb-1">Shop all <ArrowRight size={13} /></Link>
        </Reveal>

        <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-20">
          {cards.map((c, i) => (
            <CollectionCard key={c.label} card={c} n={i} className={LAYOUT[i].col} ratio={LAYOUT[i].ratio} />
          ))}

          {/* Bulk orders for companies: a card on phones, a spread across the page on wide screens */}
          <div className="col-span-1 lg:col-span-12 lg:mt-16">
            <Link href={company.href} className="group block lg:grid lg:grid-cols-12 lg:items-end lg:gap-8">
              <ImageReveal className="relative aspect-[3/4] overflow-hidden bg-champagne lg:col-span-5 lg:aspect-[4/5]">
                <SmartImage
                  src={company.img}
                  alt={bulk.imageAlt}
                  sizes="(max-width: 1024px) 50vw, 40vw"
                  className="h-full w-full"
                  imgClassName="transition-transform duration-[1800ms] ease-[var(--ease-lux)] group-hover:scale-[1.05]"
                />
              </ImageReveal>
              <div className="relative mt-5 flex items-start justify-between gap-4 pb-4 lg:col-span-6 lg:col-start-7 lg:mt-0 lg:flex-col-reverse lg:justify-end lg:gap-8 lg:pb-12">
                <div className="min-w-0">
                  <p className="display text-[clamp(1.35rem,2.5vw,2.5rem)] leading-[1.05] transition-colors duration-500 group-hover:text-gold-deep lg:text-[clamp(3rem,5.6vw,5.6rem)] lg:leading-[0.98]">
                    Bulk <em>orders</em>
                  </p>
                  <p className="mt-2.5 text-[0.6rem] font-semibold uppercase tracking-[0.26em] text-muted lg:mt-6">{company.meta}</p>
                  <p className="mt-6 hidden max-w-md text-ink-soft lg:block">Perfume and minis in quantity, for gifts to clients and teams, events and festive gifting.</p>
                  <span className="link-lux mt-10 hidden lg:inline-flex">About bulk orders <ArrowRight size={14} /></span>
                </div>
                <span className="numeral shrink-0 text-[1rem] leading-none lg:text-[1.4rem]">{pad(cards.length + 1)}</span>
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-line" />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ink transition-transform duration-[900ms] ease-[var(--ease-curtain)] group-hover:scale-x-100" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* By scent family */}
      <section className="container-lux mt-28 md:mt-44">
        <SectionHeading index="02" eyebrow="By scent family" title="Know the kind of scent you like? Start with its *family*." />
        <div className="mt-14 border-t border-ink md:mt-20">
          {families.map((f, i) => (
            <Reveal key={f.value} delay={i * 0.05} y={20}>
              <Link
                href={`/shop?type=perfume&family=${f.value}`}
                className="group relative isolate grid gap-6 border-b border-line px-1 py-8 md:grid-cols-12 md:items-center md:gap-8 md:px-5 md:py-10"
              >
                <span aria-hidden className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-champagne transition-transform duration-700 ease-[var(--ease-curtain)] group-hover:scale-y-100" />
                <p className="numeral text-[1.05rem] leading-none md:col-span-1">{pad(i + 1)}</p>
                <p className="display text-[clamp(2rem,4vw,3.6rem)] leading-none transition-colors duration-500 group-hover:text-gold-deep md:col-span-4">{f.label}</p>
                <ul className="flex flex-wrap gap-3 md:col-span-5 md:gap-4">
                  {f.members.map((m, k) => (
                    <li
                      key={m.id}
                      className="w-[74px] transition-transform duration-700 ease-[var(--ease-lux)] group-hover:-translate-y-1.5 md:w-[86px]"
                      style={{ transitionDelay: `${k * 70}ms` }}
                    >
                      <SmartImage src={m.image_url} alt="" sizes="90px" tone={lookFor(m.slug).tint} className="aspect-square w-full" />
                      <p className="name-caps mt-2 text-[0.58rem] leading-snug tracking-[0.14em] text-balance">{m.name}</p>
                    </li>
                  ))}
                </ul>
                <span className="link-lux justify-self-start md:col-span-2 md:justify-self-end">Shop {f.label.toLowerCase()} <ArrowRight size={14} /></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Scent quiz */}
      <section className="container-lux mt-28 md:mt-44">
        <div className="relative overflow-hidden bg-champagne">
          <div aria-hidden className="stripes stripe-band" />
          <div className="grid items-center gap-10 px-6 py-16 sm:px-12 md:py-24 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:py-20">
            <Parallax speed={0.08} className="hidden lg:col-span-3 lg:block">
              <div className="relative aspect-[3/4] overflow-hidden">
                <SmartImage src="/images/editorial/rydr.webp" alt="" sizes="28vw" className="h-full w-full" />
              </div>
            </Parallax>
            <div className="text-center lg:col-span-6">
              <Reveal className="mb-7"><Eyebrow index="03" center>Scent quiz</Eyebrow></Reveal>
              <SplitText as="h2" text="Not sure where to start? Let us *suggest* one." className="display t-2 mx-auto max-w-xl text-balance" />
              <Reveal delay={0.15}><p className="lead mx-auto mt-6 max-w-md">Answer a few quick questions in the chat and we will suggest perfumes to try.</p></Reveal>
              <Reveal delay={0.25} className="mt-10 flex flex-wrap justify-center gap-3">
                <QuizButton />
                <Link href="/shop" className="btn btn-outline">Shop all</Link>
              </Reveal>
            </div>
            <Parallax speed={-0.08} className="hidden lg:col-span-3 lg:mt-24 lg:block">
              <div className="relative aspect-[3/4] overflow-hidden">
                <SmartImage src="/images/products/effortless-elegance-0.webp" alt="" sizes="28vw" className="h-full w-full" />
              </div>
            </Parallax>
          </div>
        </div>
      </section>
    </>
  );
}

/** A collection, gallery style: the picture uncovered like a curtain, its name in Didone, the live count beneath. */
function CollectionCard({ card: c, n, className, ratio }: { card: Card; n: number; className?: string; ratio: string }) {
  return (
    <div className={className}>
      <Link href={c.href} className="group block">
        <ImageReveal className={clsx("relative overflow-hidden bg-champagne", ratio)} from={n % 2 ? "top" : "bottom"} delay={(n % 3) * 0.08}>
          <SmartImage
            src={c.img}
            alt={c.label}
            sizes="(max-width: 1024px) 50vw, 42vw"
            priority={n < 2}
            className="h-full w-full"
            imgClassName="transition-transform duration-[1800ms] ease-[var(--ease-lux)] group-hover:scale-[1.05]"
          />
        </ImageReveal>
        <div className="relative mt-5 flex items-start justify-between gap-4 pb-4">
          <div className="min-w-0">
            <p className="display text-[clamp(1.35rem,2.5vw,2.5rem)] leading-[1.05] transition-colors duration-500 group-hover:text-gold-deep">{c.label}</p>
            <p className="mt-2.5 text-[0.6rem] font-semibold uppercase tracking-[0.26em] text-muted">{c.meta}</p>
          </div>
          <span className="numeral shrink-0 text-[1rem] leading-none">{pad(n + 1)}</span>
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-line" />
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ink transition-transform duration-[900ms] ease-[var(--ease-curtain)] group-hover:scale-x-100" />
        </div>
      </Link>
    </div>
  );
}
