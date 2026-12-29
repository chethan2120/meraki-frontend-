"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { SmartImage } from "../ui/SmartImage";
import { ArrowRight } from "../ui/Icons";
import { EASE, LIFT_S, LIFT_Y } from "./timing";
import { useReduceAtMount } from "@/components/motion/useReduce";

export interface HimHerItem { key: "men" | "women"; label: string; href: string; image: string; meta: string }

/**
 * Two campaign pictures side by side, always the same size. Both files have the same shape, with
 * the bottle at the same size and place, so the two bottles match on every screen; nothing zooms
 * in under the pointer. When a frame is wider than its photo, the crop comes from the bottom
 * (flowers and stone), never from the gold cap.
 */
export function HimHer({ items }: { items: HimHerItem[] }) {
  const startShown = useReduceAtMount();
  return (
    <section className="container-lux py-12 md:py-16">
      <div className="flex flex-col gap-5 md:h-[min(70vh,560px)] md:flex-row md:gap-6 lg:h-[min(84vh,820px)]">
        {items.map((it, i) => (
          <motion.div
            key={it.key}
            initial={startShown ? false : { opacity: 0, y: LIFT_Y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: LIFT_S, delay: i * 0.1, ease: EASE }}
            // Stacked on phones, each card keeps its own 4:5 height; side by side (md and up) they share the row equally.
            className="relative aspect-[4/5] overflow-hidden md:aspect-auto md:flex-1"
          >
            <Link href={it.href} className="group absolute inset-0 block">
              <SmartImage
                src={it.image}
                alt={it.label}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="h-[calc(100%-1px)] w-full" // ends just above the label's lower edge, or a dark hairline shows under it on phones
                imgClassName="object-[50%_20%]"
              />
              {/* a gallery label on paper */}
              <div className="absolute bottom-0 left-0 max-w-[calc(100%-2.5rem)] bg-paper px-6 pb-6 pt-5 md:px-9 md:pb-8 md:pt-7">
                <p className="flex items-center gap-3">
                  <span className="numeral text-[0.95rem] leading-none">{i === 0 ? "I" : "II"}</span>
                  <span className="h-px w-8 bg-gold/60 transition-[width] duration-700 ease-[var(--ease-lux)] group-hover:w-14" />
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
