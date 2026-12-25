"use client";

import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { SmartImage } from "../ui/SmartImage";
import { ArrowRight } from "../ui/Icons";

export type SkinRow = { value: string; label: string; count: number; image: string | null };

/**
 * The skin types as an index: large Didone names with their live counts, each linking to the
 * shop filtered by that skin. With a mouse, a photo of a soap for that skin floats behind the
 * pointer; on touch screens (and with reduced motion) a small photo sits in the row instead.
 */
export function SkinIndex({ rows }: { rows: SkinRow[] }) {
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  // decided after mount, so the server and the first client render agree
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const float = ready && !reduce;
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 170, damping: 24, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 170, damping: 24, mass: 0.6 });

  const move = (e: React.PointerEvent, jump = false) => {
    if (e.pointerType !== "mouse" || !box.current) return;
    const r = box.current.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
    // arriving from outside: start the photo at the pointer instead of flying in from a corner
    if (jump) { sx.jump(e.clientX - r.left); sy.jump(e.clientY - r.top); }
  };

  const shown = active !== null ? rows[active] : null;

  return (
    <div
      ref={box}
      className="relative"
      onPointerEnter={(e) => move(e, true)}
      onPointerMove={(e) => move(e)}
      onPointerLeave={() => setActive(null)}
    >
      {float && (
        <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 z-0 hidden lg:block" style={{ x: sx, y: sy }}>
          <AnimatePresence>
            {shown?.image && (
              <motion.div
                key={shown.value}
                className="absolute -left-[8.5rem] -top-[10.6rem] aspect-[4/5] w-[17rem] overflow-hidden bg-champagne"
                initial={{ opacity: 0, scale: 0.9, clipPath: "inset(14% 14% 14% 14%)" }}
                animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0%)" }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <SmartImage src={shown.image} alt="" sizes="272px" className="h-full w-full" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      <ul className="relative z-10 border-t border-line-strong">
        {rows.map((s, i) => (
          <li key={s.value} className="border-b border-line">
            <Link
              href={`/shop?type=soaps&skin=${s.value}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              className="group grid grid-cols-[1fr_auto] items-center gap-5 py-6 sm:grid-cols-[3rem_1fr_auto] sm:gap-8 md:py-8"
            >
              <span aria-hidden className="hidden font-display text-[1rem] italic text-gold sm:block">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 transition-transform duration-700 ease-[var(--ease-lux)] group-hover:translate-x-3 sm:gap-x-4">
                <span className="display text-[clamp(1.6rem,4.4vw,4rem)] leading-[1.05] transition-colors duration-500 group-hover:text-gold-deep">{s.label}</span>
                <span className="font-display text-[clamp(0.95rem,1.4vw,1.25rem)] italic text-gold">({s.count})</span>
              </span>
              <span className="flex items-center gap-4">
                {s.image && (
                  <span aria-hidden className={clsx("relative block h-16 w-[3.2rem] overflow-hidden", float && "lg:hidden")}>
                    <SmartImage src={s.image} alt="" sizes="52px" className="h-full w-full" />
                  </span>
                )}
                <span aria-hidden className="grid h-11 w-11 place-items-center border border-line-strong text-ink transition-colors duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                  <ArrowRight size={15} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
