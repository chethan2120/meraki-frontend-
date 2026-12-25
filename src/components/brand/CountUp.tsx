"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * Counts from 0 to `to` when scrolled into view. The suffix can carry its own style
 * (`suffixClassName`), e.g. the gold italic. Screen readers hear the final figure only.
 */
export function CountUp({
  to, suffix = "", className, suffixClassName, duration = 2.2,
}: { to: number; suffix?: string; className?: string; suffixClassName?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) { setN(to); return; }
    const c = animate(0, to, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, duration, reduce]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{to}{suffix}</span>
      <span aria-hidden className="tabular-nums">
        {n}
        {suffix && <span className={suffixClassName}>{suffix}</span>}
      </span>
    </span>
  );
}
