"use client";

import Link from "next/link";
import { motion } from "motion/react";
import clsx from "clsx";
import { lasting } from "@/lib/data/site";
import { Eyebrow } from "../ui/SectionHeading";
import { Reveal } from "../motion/Reveal";
import { SplitText } from "../motion/SplitText";
import { useReduceAtMount } from "../motion/useReduce";
import { ArrowRight } from "../ui/Icons";

export interface LastingExample {
  name: string;
  href: string;
  /** The first top, heart and base note of the perfume, as listed in the catalogue. */
  notes: [string | null, string | null, string | null];
}

/**
 * "Made to last": the perfume oils stay on skin for up to 36 hours (the client's claim; the figure
 * lives in site.ts). Set as a typographic spread on the paper ground, a breath between the photo
 * sections around it: the words on the left; on the right, on a champagne panel, the hours set large
 * over a hairline that draws itself from the first spray to the last hour, with the three stages of a
 * perfume along it, named in one of ours (its first top, heart and base notes).
 */
export function LongLasting({ example, index = "03" }: { example: LastingExample | null; index?: string }) {
  const h = lasting.hours;
  const startShown = useReduceAtMount();
  const stages = [
    { stage: "The opening", note: example?.notes[0], when: "The first minutes" },
    { stage: "The heart", note: example?.notes[1], when: "Through the day" },
    { stage: "The base", note: example?.notes[2], when: `Up to ${h} hours` },
  ];

  return (
    <section className="relative overflow-x-clip py-24 md:py-32">
      <div className="container-lux grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* the words */}
        <div className="max-w-xl lg:col-span-5 lg:max-w-none">
          <Reveal className="mb-6"><Eyebrow index={index}>Made to last</Eyebrow></Reveal>
          <SplitText text={`Up to *${h} hours* on skin`} className="display t-1" />
          <Reveal delay={0.12}>
            <p className="lead mt-7 max-w-md">
              Every Meraki Blends eau de parfum is made with fine perfume oils, so the scent you put on in the morning stays with you
              through the day and into the next: up to {h} hours.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <p className="mt-5 max-w-md text-[0.9rem] leading-relaxed text-ink-soft">
              For the longest wear, spray on the wrists, the neck and behind the ears, and let it dry without rubbing.
            </p>
          </Reveal>
          <Reveal delay={0.24} className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Link href="/shop?type=perfume" className="btn btn-primary">Shop perfume <ArrowRight size={14} /></Link>
            {example && <Link href={example.href} className="link-lux">Meet {example.name} <ArrowRight size={14} /></Link>}
          </Reveal>
        </div>

        {/* the hours */}
        <div className="lg:col-span-7 xl:col-span-6 xl:col-start-7">
          <div className="relative overflow-hidden bg-champagne px-6 pb-9 pt-10 sm:px-10 sm:pb-12 sm:pt-14 xl:px-14">
            <div aria-hidden className="stripes-soft absolute inset-0" />
            <Reveal className="relative flex items-end gap-3 sm:gap-5">
              <span className="mb-[0.9em] text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-gold-deep sm:text-[0.66rem]">Up to</span>
              <span aria-hidden className="font-display text-[clamp(6.5rem,17vw,13.5rem)] leading-[0.78] tracking-[-0.03em] text-ink">{h}</span>
              <span className="mb-[0.35em] font-display text-[clamp(1.6rem,3vw,2.6rem)] italic leading-none text-burgundy">
                <span className="sr-only">{h} </span>hours
              </span>
            </Reveal>

            <ol className="relative mt-12 grid grid-cols-3 gap-3 sm:mt-16 sm:gap-6" aria-label="How a perfume wears">
              {/* the hairline, and the gold that draws along it */}
              <span aria-hidden className="absolute inset-x-0 top-[5px] h-px bg-ink/15" />
              <motion.span
                aria-hidden
                className="absolute inset-x-0 top-[5px] h-px origin-left bg-gold"
                initial={startShown ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              />
              {stages.map((s, i) => (
                <Reveal as="li" key={s.stage} delay={0.3 + i * 0.35} y={14} className={clsx("relative", i === 1 && "text-center", i === 2 && "text-right")}>
                  <span
                    aria-hidden
                    className={clsx("block h-[11px] w-[11px] rotate-45 border border-gold bg-champagne", i === 1 && "mx-auto", i === 2 && "ml-auto bg-gold")}
                  />
                  <p className="mt-5 text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-gold-deep sm:text-[0.62rem] sm:tracking-[0.28em]">{s.stage}</p>
                  {s.note && <p className="mt-2 font-display text-[1.15rem] italic leading-tight text-ink sm:text-[1.5rem]">{s.note}</p>}
                  <p className="mt-1.5 text-[0.72rem] leading-snug text-muted sm:text-[0.8rem]">{s.when}</p>
                </Reveal>
              ))}
            </ol>
            {example && (
              <p className="relative mt-9 border-t border-ink/10 pt-4 text-[0.75rem] text-muted sm:mt-11">
                The notes of {example.name}, from the first spray to the last hour.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
