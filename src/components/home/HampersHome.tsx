import Link from "next/link";
import { hampersHome, hamperOccasions, waLink } from "@/lib/data/site";
import { SmartImage } from "../ui/SmartImage";
import { Eyebrow } from "../ui/SectionHeading";
import { ImageReveal } from "../motion/Parallax";
import { Rail, Reveal } from "../motion/Reveal";
import { SplitText } from "../motion/SplitText";
import { WhatsAppIcon, ArrowRight } from "../ui/Icons";

const FEATURE = 1; // the wooden tray: the one past hamper with no words printed on the photo
// Every photo here carries its description as a visible caption, so the pictures themselves have
// empty alt text and a screen reader hears each description once.

/**
 * Gift hampers, laid out like a spread from a gift catalogue. On wide screens: the words and the
 * two ways in; the wooden tray large, on a champagne mat, with its tag; the other three past
 * hampers as a column of small prints, each captioned. The feature is sized from the screen's
 * height, so the spread always fits one screen. Smaller screens get the four photos as a rail
 * (phones) or a row (tablets), without the tag, which would cover too much of a small photo.
 */
export function HampersHome({ index = "06" }: { index?: string }) {
  const all = hampersHome.map((h, i) => ({ ...h, n: String(i + 1).padStart(2, "0") }));
  const feature = all[FEATURE];
  const prints = all.filter((_, i) => i !== FEATURE);

  return (
    <section className="relative overflow-x-clip py-24 md:py-32 xl:py-24">
      <div className="container-lux grid gap-14 xl:grid-cols-12 xl:items-center xl:gap-10">
        {/* the words */}
        <div className="max-w-xl xl:col-span-4 xl:max-w-none">
          <Reveal className="mb-6"><Eyebrow index={index}>Gifting</Eyebrow></Reveal>
          <SplitText text="Gift *hampers*" className="display t-1" />
          <Reveal delay={0.12}>
            <p className="lead mt-7">Perfume, handmade soap and candles, packed in a box. Tell us the occasion and your budget on WhatsApp, and we will suggest what goes inside.</p>
          </Reveal>
          <Reveal delay={0.18}>
            {/* two by two, each with its own mark, so a wrapped line never starts on a separator */}
            <ul className="mt-8 grid max-w-md grid-cols-2 gap-x-6 gap-y-3.5 border-y border-line py-5" aria-label="Occasions">
              {hamperOccasions.map((o) => (
                <li key={o} className="flex items-center gap-3 font-display text-[1.25rem] italic leading-none text-ink-soft">
                  <span aria-hidden className="h-1 w-1 shrink-0 rotate-45 bg-gold" />
                  {o}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.24} className="mt-9 flex flex-wrap gap-3">
            <a href={waLink("Hello Meraki Blends, I would like to order a gift hamper.")} target="_blank" rel="noopener" className="btn btn-primary">
              <WhatsAppIcon size={16} /> Plan a hamper on WhatsApp
            </a>
            <Link href="/shop#hampers" className="btn btn-outline">See hampers <ArrowRight size={14} /></Link>
          </Reveal>
        </div>

        {/* wide screens: the feature on its mat */}
        <figure className="hidden xl:col-span-5 xl:block">
          <div className="relative mx-auto pb-8 pl-8" style={{ width: "min(100%, calc((100svh - 12rem) * 0.75 + 2rem))" }}>
            <div aria-hidden className="absolute bottom-0 left-0 right-8 top-8 bg-champagne" />
            <div className="frame-marks relative">
              <ImageReveal from="right" className="relative aspect-[3/4] overflow-hidden bg-porcelain">
                <SmartImage src={feature.src} alt="" sizes="(min-width: 1520px) 560px, 36vw" className="h-full w-full" />
              </ImageReveal>
              <Tag className="absolute -left-12 top-10 z-[3]" />
            </div>
          </div>
          <figcaption className="mx-auto mt-4 flex max-w-md gap-3 pl-8 text-[0.8rem] leading-snug text-muted">
            <span className="numeral shrink-0 text-[0.9rem]">{feature.n}</span>
            {feature.alt}
          </figcaption>
        </figure>

        {/* wide screens: the other three, as small captioned prints */}
        <ul className="hidden xl:col-span-3 xl:flex xl:flex-col xl:gap-5" aria-label="More past hampers">
          {prints.map((h, k) => (
            <Reveal as="li" key={h.src} delay={0.1 + k * 0.08} y={18}>
              <Link href="/shop#hampers" className="group grid grid-cols-[42%_1fr] items-center gap-4">
                <span className="relative block aspect-[4/5] overflow-hidden bg-porcelain">
                  <SmartImage
                    src={h.src}
                    alt=""
                    sizes="140px"
                    className="h-full w-full"
                    imgClassName="transition-transform duration-[1200ms] ease-[var(--ease-lux)] group-hover:scale-[1.05]"
                  />
                </span>
                <span className="text-[0.8rem] leading-snug text-muted">
                  <span className="numeral block text-[0.95rem]">{h.n}</span>
                  <span className="mt-1 block transition-colors duration-500 group-hover:text-ink">{h.alt}</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        {/* phones and tablets: the four, as a rail that becomes a row */}
        <Rail as="ul" className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0 xl:hidden" aria-label="Past hampers">
          {all.map((h, k) => (
            <Reveal as="li" key={h.src} delay={k * 0.06} y={18} className="w-[64vw] shrink-0 snap-start sm:w-[40vw] md:w-auto">
              <Link href="/shop#hampers" className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden bg-porcelain">
                  <SmartImage src={h.src} alt="" sizes="(max-width: 640px) 64vw, (max-width: 768px) 40vw, 24vw" className="h-full w-full" />
                </span>
                <span className="mt-3 flex gap-3 text-[0.78rem] leading-snug text-muted">
                  <span className="numeral shrink-0 text-[0.85rem]">{h.n}</span>
                  {h.alt}
                </span>
              </Link>
            </Reveal>
          ))}
        </Rail>
      </div>
    </section>
  );
}

/** A paper gift tag with a punched hole: hampers are made to order (brief, part 1). */
function Tag({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="-rotate-[4deg] drop-shadow-[0_10px_16px_rgb(42_27_20/0.18)]">
        <p className="relative bg-paper py-2.5 pl-10 pr-5 [clip-path:polygon(20px_0,100%_0,100%_100%,20px_100%,0_50%)]">
          <span aria-hidden className="absolute left-[17px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-champagne ring-1 ring-gold/70" />
          <span aria-hidden className="absolute inset-y-1.5 left-[30px] right-1.5 border border-gold/35" />
          <span className="relative font-display text-[1.12rem] italic leading-none text-ink">Made to order</span>
        </p>
      </div>
    </div>
  );
}
