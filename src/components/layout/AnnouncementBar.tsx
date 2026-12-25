"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { shippingCopy, useStore } from "@/lib/store";
import { lasting } from "@/lib/data/site";

/**
 * The bar above the header: the perfume oils' lasting power, then delivery, cash on delivery and
 * returns, one at a time. The next line rises in as the last one leaves, so the bar is never empty;
 * it holds still while the pointer is on it.
 */
export function AnnouncementBar() {
  const { shipping } = useStore();
  const messages = useMemo(() => {
    const c = shippingCopy(shipping);
    const lines: ReactNode[] = [
      <>
        Fine perfume oils <span aria-hidden className="text-gold-light/80">·</span>
        <span className="sr-only">,</span>{" "}
        <em className="font-display text-[0.84rem] font-normal normal-case italic tracking-[0.01em] text-gold-light sm:text-[0.9rem]">up to {lasting.hours} hours</em>{" "}
        on skin
      </>,
    ];
    for (const m of [c.announceDelivery, c.announceCod, "Returns within 7 days on unopened products"]) if (m) lines.push(m);
    return lines;
  }, [shipping]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((n) => (n + 1) % messages.length), 4200);
    return () => clearInterval(t);
  }, [messages.length, paused]);

  return (
    <div
      className="relative z-50 h-[34px] overflow-hidden bg-ink text-paper"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <AnimatePresence initial={false}>
        <motion.p
          key={i}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          className="absolute inset-0 flex items-center justify-center gap-4 whitespace-nowrap px-3 text-[0.56rem] font-semibold uppercase tracking-[0.14em] sm:text-[0.6rem] sm:tracking-[0.3em]"
        >
          {/* one line on every screen; no live region, so a screen reader is not interrupted every few seconds */}
          <span aria-hidden className="hidden h-px w-6 bg-gold-light/70 sm:block" />
          <span>{messages[i % messages.length]}</span>
          <span aria-hidden className="hidden h-px w-6 bg-gold-light/70 sm:block" />
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
