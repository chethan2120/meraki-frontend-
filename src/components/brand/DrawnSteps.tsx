"use client";

import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import clsx from "clsx";
import { Reveal } from "../motion/Reveal";

/**
 * Numbered steps on a hairline that fills with gold as the reader scrolls;
 * each square mark lights up as the line reaches it.
 */
export function DrawnSteps({ steps }: { steps: { title: string; text: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 78%", "end 60%"] });
  const [reached, setReached] = useState(-1);
  const n = steps.length;

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    let r = -1;
    if (v > 0.005) for (let i = 0; i < n; i++) if (v >= (n > 1 ? i / (n - 1) : 0) - 0.02) r = i;
    setReached(r);
  });

  return (
    <ol ref={ref} className="relative">
      {steps.map((s, i) => (
        <li key={s.title} className="relative grid grid-cols-[3.5rem_1fr] gap-x-6 pb-12 last:pb-0 sm:grid-cols-[4rem_1fr] sm:gap-x-8">
          {i < n - 1 && <Segment progress={scrollYProgress} from={i / (n - 1)} to={(i + 1) / (n - 1)} />}
          <span
            className={clsx(
              "relative z-10 grid h-14 w-14 place-items-center border bg-paper transition-colors duration-700 sm:h-16 sm:w-16",
              i <= reached ? "border-gold text-gold-deep" : "border-line-strong text-faint",
            )}
          >
            <span className="font-display text-[1.25rem] italic leading-none">{String(i + 1).padStart(2, "0")}</span>
          </span>
          <Reveal className="pt-2 sm:pt-3">
            <h3 className="display t-3">{s.title}</h3>
            <p className="mt-2 max-w-md text-ink-soft">{s.text}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

/** The stretch of line from one mark down to the next. */
function Segment({ progress, from, to }: { progress: MotionValue<number>; from: number; to: number }) {
  const scaleY = useTransform(progress, [from, to], [0, 1]);
  return (
    <span aria-hidden className="absolute bottom-0 left-7 top-14 w-px bg-line sm:left-8 sm:top-16">
      <motion.span style={{ scaleY }} className="absolute inset-0 origin-top bg-gold" />
    </span>
  );
}
