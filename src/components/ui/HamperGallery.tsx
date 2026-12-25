"use client";

import clsx from "clsx";
import { motion } from "motion/react";
import { SmartImage } from "./SmartImage";
import { useReduceAtMount } from "@/components/motion/useReduce";

const curtain = [0.76, 0, 0.24, 1] as const;
const lux = [0.22, 1, 0.36, 1] as const;

/**
 * Past hampers hung like a gallery wall: two staggered columns, each photo uncovered by a
 * rising curtain, with a numbered label beneath. The photos keep their 4:5 cut, so the words
 * printed on the boxes are never cropped.
 */
export function HamperGallery({
  items, captions = true, className,
}: { items: { src: string; alt: string }[]; captions?: boolean; className?: string }) {
  const startShown = useReduceAtMount();
  return (
    <div className={clsx("grid grid-cols-2 gap-x-4 gap-y-10 pb-12 sm:gap-x-7 sm:gap-y-14 sm:pb-24", className)}>
      {items.map((h, i) => {
        const delay = (i % 2) * 0.16;
        return (
          <motion.figure
            key={h.src + i}
            className={clsx(i % 2 === 1 && "translate-y-12 sm:translate-y-24")}
            initial={startShown ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
          >
            <motion.div
              className="group relative aspect-[4/5] overflow-hidden bg-champagne"
              variants={{
                hidden: { clipPath: "inset(100% 0% 0% 0%)" },
                show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.4, delay, ease: curtain } },
              }}
            >
              <motion.div
                className="absolute inset-0"
                variants={{ hidden: { scale: 1.18 }, show: { scale: 1, transition: { duration: 2.2, delay, ease: lux } } }}
              >
                <SmartImage
                  src={h.src}
                  alt={h.alt}
                  sizes="(max-width: 1024px) 50vw, 30vw"
                  className="h-full w-full"
                  imgClassName="transition-transform duration-[1600ms] ease-[var(--ease-lux)] group-hover:scale-[1.06]"
                />
              </motion.div>
            </motion.div>
            {captions && (
              <motion.figcaption
                className="mt-4 flex items-baseline gap-3"
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 1, delay: delay + 0.5, ease: lux } } }}
              >
                <span className="numeral shrink-0 text-[0.95rem] leading-none">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[0.78rem] leading-snug text-muted">{h.alt}</span>
              </motion.figcaption>
            )}
          </motion.figure>
        );
      })}
    </div>
  );
}
