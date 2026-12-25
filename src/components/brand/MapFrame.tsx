"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useReduceAtMount } from "@/components/motion/useReduce";

/**
 * The store map in a gallery mount: a hairline frame with gold corner marks. It opens from the
 * centre as it scrolls in, and stays softened to the site's palette until hovered or focused.
 * `children` sit over the map, e.g. a small caption card.
 */
export function MapFrame({ src, title, children }: { src: string; title: string; children?: ReactNode }) {
  const startShown = useReduceAtMount();
  return (
    // the unclipped frame watches the scroll (Chrome treats a fully clipped element as off screen)
    <motion.div className="frame-marks" initial={startShown ? false : "shut"} whileInView="open" viewport={{ once: true, amount: 0.3 }}>
      <motion.div
        variants={{
          shut: { clipPath: "inset(0% 50% 0% 50%)" },
          open: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.6, ease: [0.76, 0, 0.24, 1] } },
        }}
        className="group relative border border-line bg-paper p-2 sm:p-3"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-champagne sm:aspect-[16/9] lg:aspect-[21/8]">
          <iframe
            src={src}
            title={title}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0 [filter:grayscale(1)_sepia(0.2)_contrast(0.94)_brightness(1.04)] transition-[filter] duration-1000 ease-[var(--ease-lux)] group-focus-within:[filter:none] group-hover:[filter:none]"
          />
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}
