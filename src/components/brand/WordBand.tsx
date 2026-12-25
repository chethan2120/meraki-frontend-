"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { Fragment, useRef } from "react";
import clsx from "clsx";
import { useReduce } from "@/components/motion/useReduce";

/**
 * A line of words set very large that slides sideways as the page scrolls past.
 * Decoration only (hidden from screen readers): every other word is set in the gold italic,
 * with a small diamond between them.
 */
export function WordBand({ words, className, reverse = false }: { words: string[]; className?: string; reverse?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduce();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], reverse ? ["-32%", "-4%"] : ["-4%", "-32%"]);
  const line = Array.from({ length: 4 }, () => words).flat();

  return (
    <div ref={ref} aria-hidden className={clsx("pointer-events-none select-none overflow-hidden", className)}>
      <motion.div style={reduce ? undefined : { x }} className="flex w-max items-center whitespace-nowrap will-change-transform">
        {line.map((w, i) => (
          <Fragment key={i}>
            <span
              className={clsx(
                "font-display text-[clamp(3.4rem,10vw,9.5rem)] leading-[1.1] tracking-[-0.02em]",
                i % 2 ? "italic text-gold-light" : "text-sand",
              )}
            >
              {w}
            </span>
            <span className="mx-[clamp(1.2rem,3vw,3rem)] inline-block h-[clamp(0.5rem,1vw,0.85rem)] w-[clamp(0.5rem,1vw,0.85rem)] rotate-45 border border-gold-light" />
          </Fragment>
        ))}
      </motion.div>
    </div>
  );
}
