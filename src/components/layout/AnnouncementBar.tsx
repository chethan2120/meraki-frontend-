"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { shippingCopy, useStore } from "@/lib/store";

export function AnnouncementBar() {
  const { shipping } = useStore();
  const messages = useMemo(() => {
    const c = shippingCopy(shipping);
    return [c.announceDelivery, c.announceCod, "Returns within 7 days on unopened products"].filter(Boolean) as string[];
  }, [shipping]);
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % messages.length), 4200);
    return () => clearInterval(t);
  }, [messages.length]);

  return (
    <div className="relative z-50 h-[34px] overflow-hidden bg-ink text-paper">
      <div className="container-lux flex h-full items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={i}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="flex items-center gap-4 whitespace-nowrap text-[0.56rem] font-semibold uppercase tracking-[0.16em] sm:text-[0.6rem] sm:tracking-[0.3em]"
          >
            {/* one line on every screen; no live region, so a screen reader is not interrupted every few seconds */}
            <span className="hidden h-px w-6 bg-gold-light/70 sm:block" />
            {messages[i]}
            <span className="hidden h-px w-6 bg-gold-light/70 sm:block" />
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
