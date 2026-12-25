"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/lib/store";
import { CloseIcon, CheckIcon } from "../ui/Icons";

/** How long the store keeps a toast up (see `toast` in the store). The gold rule runs down with it. */
const LIFETIME = 5.2;

/** Small square notes on paper, under the masthead: top centre on phones, top right on wide screens. */
export function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 z-[90] flex flex-col items-center gap-3 px-4 md:inset-x-auto md:right-8 md:top-[8.5rem] md:w-[400px] md:px-0" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -14, clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ opacity: 0, x: 28, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-auto relative w-full max-w-[400px] overflow-hidden border border-line bg-paper shadow-[0_30px_60px_-32px_rgba(42,27,20,0.42)]"
          >
            <div className="flex items-start gap-4 p-4 pr-3">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center border border-gold-light bg-porcelain text-gold-deep"><CheckIcon size={16} /></span>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="font-display text-[1.2rem] leading-tight text-ink">{t.title}</p>
                {t.body && <p className="mt-1 text-[0.86rem] leading-snug text-ink-soft">{t.body}</p>}
                {t.action && (t.action.href ? (
                  <Link href={t.action.href} onClick={() => dismissToast(t.id)} className="link-lux mt-3 !text-[0.62rem]">{t.action.label}</Link>
                ) : (
                  <button onClick={() => { t.action?.onClick?.(); dismissToast(t.id); }} className="link-lux mt-3 !text-[0.62rem]">{t.action.label}</button>
                ))}
              </div>
              <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="grid h-8 w-8 shrink-0 place-items-center text-muted transition-colors hover:bg-porcelain hover:text-ink"><CloseIcon size={15} /></button>
            </div>
            <motion.span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gold"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: LIFETIME, ease: "linear" }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
