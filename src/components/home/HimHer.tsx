"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useState } from "react";
import { SmartImage } from "../ui/SmartImage";
import { ArrowRight } from "../ui/Icons";
import { EASE, LIFT_S, LIFT_Y } from "./timing";
import { useReduceAtMount } from "@/components/motion/useReduce";

export interface HimHerItem { key: "men" | "women"; label: string; href: string; image: string; meta: string }

/**
 * Two campaign pictures side by side; the one under the pointer opens wider.
 * Tablets get a shorter pair, so neither frame turns into a thin strip that cuts the bottle's
 * sides. When a frame is wider than its photo, the crop comes from the bottom (flowers and
 * stone), never from the gold cap.
 */
export function HimHer({ items }: { items: HimHerItem[] }) {
  const [hover, setHover] = useState<string | null>(null);
  const startShown = useReduceAtMount();
  return (
    <section className="container-lux py-20 md:py-28">
      <div className="flex flex-col gap-5 md:h-[min(70vh,560px)] md:flex-row md:gap-6 lg:h-[min(84vh,820px)]">
        {items.map((it, i) => (
          <motion.div
            key={it.key}
            onMouseEnter={() => setHover(it.key)}
            onMouseLeave={() => setHover(null)}
            initial={startShown ? false : { opacity: 0, y: LIFT_Y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: LIFT_S, delay: i * 0.1, ease: EASE }}
            // Side by side (md and up) the pair shares the row by flex-grow. Stacked on phones, each card keeps its
            // own 4:5 height: a zero flex-basis there would fold both cards to nothing.
            style={{ flexGrow: hover === null ? 1 : hover === it.key ? 1.5 : 0.75 }}
            className="relative aspect-[4/5] overflow-hidden transition-[flex-grow] duration-[900ms] ease-[var(--ease-lux)] md:aspect-auto md:basis-0"
          >
            <Link href={it.href} className="group absolute inset-0 block">
              <SmartImage
                src={it.image}
                alt={it.label}
                sizes="(max-width: 768px) 100vw, 60vw"
                className="h-full w-full"
                imgClassName="object-[50%_20%] transition-transform duration-[1400ms] ease-[var(--ease-lux)] group-hover:scale-[1.04]"
              />
              {/* a gallery label on paper */}
              <div className="absolute bottom-0 left-0 max-w-[calc(100%-2.5rem)] bg-paper px-6 pb-6 pt-5 md:px-9 md:pb-8 md:pt-7">
                <p className="flex items-center gap-3">
                  <span className="numeral text-[0.95rem] leading-none">{i === 0 ? "I" : "II"}</span>
                  <span className="h-px w-8 bg-gold/60" />
                  <span className="eyebrow">Perfume</span>
                </p>
                <h3 className="display mt-3 text-[clamp(2.4rem,4.4vw,4.4rem)]">{it.label}</h3>
                <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-2">
                  <span className="text-[0.92rem] text-muted">{it.meta}</span>
                  <span className="link-lux !pb-1">Shop now <ArrowRight size={14} /></span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
