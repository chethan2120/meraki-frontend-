import Link from "next/link";
import { posterFor } from "@/lib/data/site";
import { craftPoints } from "@/lib/data/home-extra";
import { FilmFrame } from "../ui/FilmFrame";
import { SmartImage } from "../ui/SmartImage";
import { imageRatio } from "@/lib/images";
import { Eyebrow } from "../ui/SectionHeading";
import { Rail, Reveal } from "../motion/Reveal";
import { SplitText } from "../motion/SplitText";
import { ImageReveal, Parallax } from "../motion/Parallax";
import { ArrowRight } from "../ui/Icons";

/**
 * The story, in one screen. The film is shown at its own upright shape (9:16, never cropped),
 * standing on a mat striped like the bottle label; beside it, what the name means, who started
 * the house, and the way to the full story. Under it, a short row from Why Meraki: what goes into
 * every bottle, with the way to that page.
 */
export function StorySection({ video, index = "07" }: { video: string | null; index?: string }) {
  return (
    <section className="relative overflow-x-clip bg-porcelain pb-20 pt-20 md:pb-24 md:pt-28 lg:pt-16">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
      <div className="container-lux grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        {/* the words: first on phones, on the right on wide screens */}
        <div className="lg:order-2 lg:col-span-6 lg:col-start-7">
          <Reveal className="mb-8"><Eyebrow index={index}>Our story</Eyebrow></Reveal>
          <SplitText text="Meraki is a Greek word for putting your *soul* into your work" className="display t-2 text-balance" stagger={0.04} />
          <Reveal delay={0.1}>
            <span aria-hidden className="mt-10 block h-px w-16 bg-gold" />
          </Reveal>
          <Reveal delay={0.15}>
            <p className="lead mt-8 max-w-xl text-[1.08rem] !text-ink-soft">
              Ritika Agrawal started Meraki Blends after more than fifteen years in corporate work. It is a women-led company, and it sells its perfumes from its store in Nagpur and online.
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <div className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-6">
              <Link href="/story" className="btn btn-outline">Read our story <ArrowRight size={14} /></Link>
              <p className="font-display text-[1.55rem] italic leading-none text-gold-deep">Crafted with soul</p>
            </div>
          </Reveal>
        </div>

        {/* the film on its striped mat (a whisper of drift, no more) */}
        <div className="lg:order-1 lg:col-span-5 lg:col-start-1 xl:col-start-2">
          <Parallax speed={0.025}>
            <div className="relative isolate mx-auto w-fit pb-9 pr-9">
              <div aria-hidden className="absolute bottom-0 left-12 right-0 top-12 -z-10">
                <Reveal y={28} delay={0.2} className="stripes h-full w-full opacity-[0.88] [--stripe:6px]">{null}</Reveal>
              </div>
              <div className="frame-marks">
                <ImageReveal className="relative aspect-[9/16] h-[min(70svh,520px)] overflow-hidden bg-champagne lg:h-[min(calc(100svh-14rem),640px)]">
                  <FilmFrame video={video} poster={posterFor(video)} alt="A Meraki Blends film" className="h-full w-full" />
                </ImageReveal>
              </div>
              <p aria-hidden className="absolute -left-7 bottom-9 hidden rotate-180 text-[0.56rem] font-semibold uppercase tracking-[0.3em] text-faint [writing-mode:vertical-rl] sm:block">
                A Meraki Blends film
              </p>
            </div>
          </Parallax>
        </div>
      </div>

      {/* from Why Meraki: what goes into every bottle */}
      <div className="container-lux mt-20 lg:mt-16">
        <div className="border-t border-line-strong/70 pt-10 md:pt-12">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <Reveal><Eyebrow>Why Meraki</Eyebrow></Reveal>
              <Reveal delay={0.06}>
                <h3 className="display t-3 mt-4">What goes into <em>every bottle</em></h3>
              </Reveal>
            </div>
            <Reveal delay={0.1}>
              <Link href="/why-miraki" className="link-lux">Why Meraki <ArrowRight size={14} /></Link>
            </Reveal>
          </div>

          <Rail as="ul" className="no-scrollbar -mx-[var(--gutter)] mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:gap-y-8 sm:overflow-visible sm:px-0 lg:grid-cols-3 lg:gap-x-12">
            {craftPoints.map((c, i) => (
              <Reveal
                as="li"
                key={c.title}
                delay={0.05 * (i % 3)}
                y={18}
                className="grid w-[74vw] shrink-0 snap-start grid-cols-[4.5rem_1fr] items-start gap-5 sm:w-auto"
              >
                {/* the photo in its own shape, so a tall bottle keeps its cap */}
                <div style={{ aspectRatio: imageRatio(c.image) ?? 1 }}>
                  <SmartImage src={c.image} alt="" sizes="96px" className="h-full w-full" />
                </div>
                <div>
                  <p className="flex items-baseline gap-3">
                    <span className="numeral text-[0.95rem] leading-none">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-[1.25rem] leading-tight text-ink">{c.title}</span>
                  </p>
                  <p className="mt-2 text-[0.88rem] leading-relaxed text-muted">{c.text}</p>
                </div>
              </Reveal>
            ))}
          </Rail>
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-line" />
    </section>
  );
}
