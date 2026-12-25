import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { getHomepageMedia, getProducts } from "@/lib/api";
import { posterFor, reels } from "@/lib/data/site";
import { PageHero } from "@/components/ui/PageHero";
import { FilmFrame } from "@/components/ui/FilmFrame";
import { SmartImage } from "@/components/ui/SmartImage";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/motion/Reveal";
import { ImageReveal, Parallax } from "@/components/motion/Parallax";
import { Magnetic } from "@/components/motion/Magnetic";
import { HorizontalCraft } from "@/components/brand/HorizontalCraft";
import { DrawnSteps } from "@/components/brand/DrawnSteps";
import { Reels, type Reel } from "@/components/home/Reels";
import { isLiveType, linksToLiveType, priceLabel, sizeLabel } from "@/lib/catalog";
import { ArrowRight } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: { absolute: "Why Choose Meraki Blends - Crafted with Soul" },
  description:
    "Meraki Blends is a women-led, women-empowering lifestyle brand creating luxury-inspired perfumes with purpose, passion, and soul.",
};

const craft = [
  { title: "Rare ingredients", text: "Oud, roses, resins and citrus oils, sourced for purity and depth.", image: "/images/craft/rare-ingredients.webp", alt: "A bottle of VELVETT among agarwood, amber resin, roses and orange" },
  { title: "Master blending", text: "Balanced compositions that unfold from the top notes to the dry-down.", image: "/images/craft/master-blending.webp", alt: "A brass balance weighing a rose against resin, beside small vials of oil" },
  { title: "Atelier craft", text: "A modern house rooted in Indian craft, made with the precision of global perfumery.", image: "/images/craft/atelier-craft.webp", alt: "A copper still pouring perfume oil into a glass beaker" },
  { title: "Long-lasting", text: "Fine perfume oils that stay on skin for up to 36 hours, then linger in memory.", image: "/images/craft/long-lasting.webp", alt: "An hourglass of golden sand beside a bottle of OSM" },
  { title: "Gift-ready", text: "Presentation that feels special before the first spray.", image: "/images/craft/gift-ready.webp", alt: "A white Meraki gift box tied with a satin ribbon" },
  { title: "Signature-worthy", text: "Distinct profiles that stand out without filling the room.", image: "/images/craft/signature-worthy.webp", alt: "A bottle of SCARLET with its striped label and red bow" },
];

const points = [
  { t: "Balanced projection", d: "Noticed, never overpowering." },
  { t: "Modern elegance", d: "A refined signature, from day to night." },
];

/* Set on one shelf: the pictures stand on a common line, tallest first. While soaps and candles
   are off the website (LIVE_TYPES in catalog.ts), the shelf holds perfume, minis and bulk orders. */
const SHELF = [
  // the first and last cards hold square photos, drawn 1.25 times the 4:5 frame's width
  { span: "md:col-span-5", sizes: "(max-width: 768px) 112vw, 50vw" },
  { span: "md:col-span-4", sizes: "(max-width: 768px) 90vw, 32vw" },
  { span: "md:col-span-3", sizes: "(max-width: 768px) 112vw, 30vw" },
];
const perfumeCard = { title: "Perfume", text: "Eau de parfum for him and for her, in 100 ml and 50 ml bottles.", cta: "Shop perfumes", href: "/shop?type=perfume", img: "/images/products/sunshine-in-a-bottle-0.webp", alt: "A bottle of DVYN among jasmine flowers" };
const soapCard = { title: "Handmade soap", text: "Bars for every skin type, with saffron, sandalwood, multani mitti, shea butter and more.", cta: "Shop soaps", href: "/shop?type=soaps", img: "/images/tiles/soaps.webp", alt: "Bars of ALSI BAR handmade soap with flax seeds" };
const candleCard = { title: "Candles", text: "Boats, bouquets, diyas and urlis, for the home and for festivals.", cta: "Shop candles", href: "/shop?type=candles", img: "/images/products/flower-bouquet-candle-2.webp", alt: "A bouquet of flower candles in a pink gift box" };
const minisCard = { title: "Minis", text: "10 ml bottles of our eau de parfum, in packs of 4, 6 or 12 that you fill with the perfumes you choose. A small way to try a scent before a full bottle.", cta: "Shop minis", href: "/shop?type=minis", img: "/images/products/meraki-perfume-minis-pack-of-12-0.webp", alt: "The Minis pack of 12 box with its twelve striped 10 ml bottles, among pearls and baby's breath" };
const bulkCard = { title: "Bulk orders", text: "Perfume and minis in quantity, for companies: gifts for clients and teams, events and festive gifting.", cta: "About bulk orders", href: "/bulk-orders", img: "/images/campaign/osm-square.webp", alt: "OSM standing in still water before a setting sun, with white flowers" };
const homeGoods = isLiveType("soaps") || isLiveType("candles");
const range = (homeGoods ? [perfumeCard, soapCard, candleCard].filter((c) => linksToLiveType(c.href)) : [perfumeCard, minisCard, bulkCard])
  .map((c, i) => ({ ...c, ...SHELF[i] }));

const steps = [
  { title: "Skill", text: "Women learn new skills and build the confidence to use them." },
  { title: "Livelihood", text: "Work in making, design and leadership that leads to financial independence." },
  { title: "Growth", text: "Women standing on their own feet, and a better future for the generations after them." },
];

const aims = [
  { k: "Our mission", v: "Empower women through skills, sustainable livelihoods and entrepreneurship, while making high-quality, eco-conscious products for everyday life." },
  { k: "Our vision", v: "Become a leading women-driven enterprise with real social impact, and inspire self-reliance and growth that includes everyone." },
];

export default async function WhyMerakiPage() {
  const [media, products] = await Promise.all([getHomepageMedia(), getProducts()]);
  const film = media.why_meraki_video;
  // Each reel's size and price come from its product ("100 ml · ₹1,599"); the film links to the story.
  const reelViews: Reel[] = reels.map((r) => {
    const p = r.slug ? products.find((x) => x.slug === r.slug) : undefined;
    return { ...r, meta: p ? [sizeLabel(p), priceLabel(p)].filter(Boolean).join(" · ") : "Our story" };
  });

  return (
    <>
      <PageHero
        page="why"
        look="cover"
        eyebrow="Why Meraki"
        title="Luxury, refined by *craft*"
        intro="Meraki Blends is a women-led perfume house. This is how we make our perfumes, and who we make them with."
      />

      {/* 01 · The craft: six pictures in a grid of three (a swipeable rail on phones) */}
      <HorizontalCraft index="01" eyebrow="The craft" title="What goes into *every bottle*" points={craft} />

      {/* 02 · The perfume */}
      <section className="container-lux py-24 md:py-36">
        <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <SectionHeading
              index="02"
              eyebrow="The perfume"
              title="Designed for *collectors*"
              size="t-1"
              intro="Each composition is built for clarity and depth: a bright opening, a confident heart and a dry-down that stays close and personal."
            />
            <div className="mt-14 grid border-t border-line-strong sm:grid-cols-2">
              {points.map((x, i) => (
                <Reveal key={x.t} delay={0.1 + i * 0.1} className={clsx("py-8", i ? "border-t border-line sm:border-l sm:border-t-0 sm:pl-8" : "sm:pr-8")}>
                  <h3 className="display t-3">{x.t}</h3>
                  <p className="mt-3 text-ink-soft">{x.d}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.3} className="mt-12">
              <Link href="/shop?type=perfume" className="btn btn-primary">Shop perfumes <ArrowRight size={14} /></Link>
            </Reveal>
          </div>

          <div className="film-cap lg:col-span-5 lg:col-start-8">
            <div className="frame-marks">
              <ImageReveal from="right" className="relative aspect-[9/16] w-full overflow-hidden">
                <FilmFrame video={film} poster={posterFor(film)} alt="A short film about Meraki Blends perfume" className="h-full w-full" />
              </ImageReveal>
            </div>
            {/* the label's stripe, as a plinth under the film */}
            <Reveal delay={0.4}><div aria-hidden className="stripes stripe-band mt-4" /></Reveal>
          </div>
        </div>
      </section>

      {/* 03 · The bottles up close: the brand's three reels */}
      <Reels reels={reelViews} index="03" />

      {/* 04 · The range */}
      <section className="border-t border-line bg-porcelain py-24 md:py-36">
        <div className="container-lux">
          <SectionHeading index="04" eyebrow="The range" title={homeGoods ? "Perfume, soap and *candles*" : "Perfume, minis and *bulk orders*"} />
          <div className="mt-16 grid gap-y-16 md:mt-20 md:grid-cols-12 md:grid-rows-[auto_auto] md:gap-y-0">
            {range.map((r, i) => (
              <Link key={r.title} href={r.href} className={clsx("group block md:row-span-2 md:grid md:grid-rows-subgrid", r.span)}>
                <div className={clsx("md:self-end", i < range.length - 1 && "md:pr-6 lg:pr-10")}>
                  <ImageReveal delay={i * 0.12} className="relative aspect-[4/5] overflow-hidden">
                    <SmartImage
                      src={r.img}
                      alt={r.alt}
                      sizes={r.sizes}
                      className="h-full w-full transition-transform duration-[1600ms] ease-[var(--ease-lux)] group-hover:scale-[1.045]"
                    />
                  </ImageReveal>
                </div>
                <Reveal delay={0.15 + i * 0.12} className={clsx("mt-6 border-t border-ink/70 pt-6 md:mt-0", i < range.length - 1 && "md:pr-6 lg:pr-10")}>
                  <span aria-hidden className="font-display text-[1.05rem] italic text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="display t-3 mt-2 transition-colors duration-500 group-hover:text-gold-deep">{r.title}</h3>
                  <p className="mt-3 max-w-sm text-ink-soft">{r.text}</p>
                  <span className="link-lux mt-6">{r.cta} <ArrowRight size={14} /></span>
                </Reveal>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 05 · Women-led */}
      <section className="container-lux py-24 md:py-36">
        <div className="grid gap-20 lg:grid-cols-12 lg:gap-10">
          <div className="lg:sticky lg:top-28 lg:col-span-6 lg:self-start">
            <div className="relative pb-16 sm:pb-24">
              <Parallax speed={0.03} className="w-[84%]">
                <ImageReveal className="relative aspect-[4/5] overflow-hidden">
                  <SmartImage src="/images/values/confidence-craft.webp" alt="An illustration of a woman measuring oil with a dropper, her blend notes open beside her" sizes="(max-width: 1024px) 80vw, 40vw" className="h-full w-full" />
                </ImageReveal>
              </Parallax>
              <Parallax speed={0.12} className="absolute bottom-0 right-0 w-[44%]">
                <div className="border border-line bg-paper p-2 sm:p-3">
                  <ImageReveal from="right" delay={0.3} className="relative aspect-[4/5] overflow-hidden">
                    <SmartImage src="/images/values/community.webp" alt="An illustration of a woman filling a Meraki bottle among white flowers" sizes="(max-width: 1024px) 40vw, 20vw" className="h-full w-full" />
                  </ImageReveal>
                </div>
              </Parallax>
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:pt-10">
            <Reveal className="mb-7"><Eyebrow index="05">Women-led</Eyebrow></Reveal>
            <SplitText as="h2" text="Empowerment through *every creation*" className="display t-2 text-balance" />
            <div className="mt-9 space-y-5 text-[1.04rem] leading-[1.85] text-ink-soft">
              <Reveal><p>Meraki Blends is founded on a simple belief: when women gain skills, income and confidence, families and communities become stronger.</p></Reveal>
              <Reveal delay={0.1}><p>We are a women-led enterprise, built to create livelihoods for women through skill development, entrepreneurship and steady employment. We work hand in hand with our partners and value their craft, traditions and voices.</p></Reveal>
            </div>
            <div className="mt-14 border-t border-line pt-12">
              <DrawnSteps steps={steps} />
            </div>
          </div>
        </div>
      </section>

      {/* Mission and vision */}
      <section className="container-lux pb-6 pt-4 md:pt-8">
        <div className="frame-marks">
          <div className="border border-line bg-champagne">
            <div className="grid md:grid-cols-2">
              {aims.map((x, i) => (
                <Reveal key={x.k} delay={i * 0.12} className={clsx("px-6 py-14 sm:px-12 md:py-20 lg:px-16", i && "border-t border-line md:border-l md:border-t-0")}>
                  <h2 className="flex items-center gap-4">
                    <span aria-hidden className="font-display text-[1.05rem] italic text-gold">{i ? "ii" : "i"}</span>
                    <span aria-hidden className="h-px w-10 bg-gold/60" />
                    <span className="eyebrow">{x.k}</span>
                  </h2>
                  <p className="display mt-8 text-[clamp(1.55rem,2.5vw,2.35rem)] leading-[1.22] text-balance">{x.v}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.25} className="flex flex-wrap justify-center gap-3 border-t border-line px-6 py-10">
              <Magnetic strength={0.2}><Link href="/shop" className="btn btn-primary">Shop the collection <ArrowRight size={14} /></Link></Magnetic>
              <Magnetic strength={0.2}><Link href="/story" className="btn btn-outline">Read our story</Link></Magnetic>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
