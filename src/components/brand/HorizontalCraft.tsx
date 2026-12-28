"use client";

import type { CSSProperties } from "react";
import { Rail, Reveal } from "../motion/Reveal";
import { SplitText } from "../motion/SplitText";
import { Eyebrow } from "../ui/SectionHeading";
import { SmartImage, imageRatio } from "../ui/SmartImage";

export type CraftPoint = { title: string; text: string; image: string; alt: string };

const PER_ROW = 3;

/**
 * The marks of the craft as a gallery wall. Every picture is shown whole, in a frame of its own
 * shape, so no bottle loses its cap:
 * - large screens: rows of three, each row one height, the widths shared out by the pictures'
 *   shapes so the row fills the line exactly;
 * - phones and tablets: a swipeable rail of pictures of one height.
 * The page always scrolls freely; nothing holds it still.
 */
export function HorizontalCraft({ eyebrow, index, title, points }: { eyebrow: string; index?: string; title: string; points: CraftPoint[] }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const ratios = points.map((p) => imageRatio(p.image) ?? 0.8);
  const average = ratios.reduce((a, b) => a + b, 0) / Math.max(ratios.length, 1);
  // Each row's shapes added up; a short last row is padded with average shapes so it is not blown up.
  const rowSum = (i: number) => {
    const start = i - (i % PER_ROW);
    const row = ratios.slice(start, start + PER_ROW);
    return row.reduce((a, b) => a + b, 0) + (PER_ROW - row.length) * average;
  };

  return (
    <section className="relative py-14 md:py-20">
      <div className="container-lux">
        <div className="max-w-2xl">
          <Reveal className="mb-6"><Eyebrow index={index}>{eyebrow}</Eyebrow></Reveal>
          <SplitText as="h2" text={title} className="display t-2 text-balance" />
        </div>
      </div>

      <Rail
        as="ol"
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-2 [--rail-h:min(96vw,60svh)] sm:[--rail-h:min(56vw,60svh)] lg:mx-auto lg:max-w-[1520px] lg:flex-wrap lg:gap-x-[var(--craft-gap)] lg:gap-y-14 lg:overflow-visible lg:pb-0 lg:[--craft-gap:2rem] xl:mt-16 xl:[--craft-gap:2.5rem]"
      >
        {points.map((p, i) => (
          <li
            key={p.title}
            style={{ "--r": ratios[i], "--share": ratios[i] / rowSum(i) } as CSSProperties}
            className="group w-[calc(var(--rail-h)*var(--r))] min-w-0 shrink-0 snap-start lg:w-[calc((100%_-_var(--craft-gap)*2_-_1px)*var(--share))]"
          >
            <Reveal delay={(i % PER_ROW) * 0.08}>
              <div className="relative overflow-hidden bg-champagne" style={{ aspectRatio: ratios[i] }}>
                <SmartImage
                  src={p.image}
                  alt={p.alt}
                  sizes="(max-width: 640px) 96vw, (max-width: 1024px) 56vw, 38vw"
                  className="h-full w-full transition-transform duration-[1600ms] ease-[var(--ease-lux)] group-hover:scale-[1.04]"
                />
              </div>
              <div className="mt-6 grid grid-cols-[2.4rem_1fr] border-t border-line pt-5">
                <span aria-hidden className="pt-1 font-display text-[1.05rem] italic leading-none text-gold">{pad(i + 1)}</span>
                <div>
                  <h3 className="display t-4 transition-colors duration-500 group-hover:text-gold-deep">{p.title}</h3>
                  <p className="mt-2 text-[0.9rem] leading-relaxed text-muted">{p.text}</p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </Rail>
    </section>
  );
}
