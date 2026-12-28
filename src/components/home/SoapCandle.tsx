"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { ProductCard } from "../shop/ProductCard";
import { Eyebrow } from "../ui/SectionHeading";
import { SplitText } from "../motion/SplitText";
import { Reveal } from "../motion/Reveal";
import { ArrowRight } from "../ui/Icons";
import { LIFT, STAGGER } from "./timing";
import { useReduceAtMount } from "@/components/motion/useReduce";

const KEYS = ["soap", "candles"] as const;
type Key = (typeof KEYS)[number];

/** Soap and candles: two lists to switch between. Phones swipe a rail; wide screens see a row of four. */
export function SoapCandle({ soaps, candles, soapCount, candleCount, index = "05" }: { soaps: Product[]; candles: Product[]; soapCount: number; candleCount: number; index?: string }) {
  const [tab, setTab] = useState<Key>("soap");
  const startShown = useReduceAtMount();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const data = {
    soap: { label: "Handmade soap", text: "Handmade bars for face and body, 100 g each. Every bar lists the skin type it suits.", list: soaps, link: `Shop all ${soapCount} soaps`, href: "/shop?type=soaps" },
    candles: { label: "Candles", text: "Scented candles in glass and tin jars, coconut shells and clay diyas.", list: candles, link: `Shop all ${candleCount} candles`, href: "/shop?type=candles" },
  }[tab];

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n = (i + 1) % KEYS.length; // two tabs: either arrow goes to the other one
    setTab(KEYS[n]);
    tabRefs.current[n]?.focus();
  };

  return (
    <section className="relative bg-champagne py-14 md:py-20">
      <div aria-hidden className="stripes-soft pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] opacity-70 lg:block" />
      <div className="container-lux relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal className="mb-6"><Eyebrow index={index}>For the home</Eyebrow></Reveal>
            <SplitText text="Soap and *candles*" className="display t-1" />
          </div>

          <div className="lg:col-span-5">
            <div role="tablist" aria-label="Soap or candles" className="flex items-baseline gap-5 font-display text-[1.6rem] leading-none sm:text-[2rem]">
              {KEYS.map((k, n) => (
                <span key={k} className="flex items-baseline gap-5">
                  {n > 0 && <span aria-hidden className="text-gold-light">/</span>}
                  <button
                    ref={(el) => { tabRefs.current[n] = el; }}
                    id={`sc-tab-${k}`}
                    role="tab"
                    aria-selected={tab === k}
                    aria-controls="sc-panel"
                    tabIndex={tab === k ? 0 : -1}
                    onClick={() => setTab(k)}
                    onKeyDown={(e) => onKey(e, n)}
                    className={clsx("relative pb-2 transition-colors duration-500", tab === k ? "text-ink" : "text-faint hover:text-ink-soft")}
                  >
                    {k === "soap" ? "Handmade soap" : "Candles"}
                    {tab === k && <motion.span layoutId="sc-underline" className="absolute inset-x-0 bottom-0 h-px bg-gold" transition={{ type: "spring", stiffness: 400, damping: 36 }} />}
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            id="sc-panel"
            role="tabpanel"
            aria-labelledby={`sc-tab-${tab}`}
            initial={startShown ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="mt-10 flex flex-col gap-5 border-t border-line-strong/60 pt-8 md:flex-row md:items-center md:justify-between">
              <p className="lead max-w-xl">{data.text}</p>
              <Link href={data.href} className="link-lux shrink-0">{data.link} <ArrowRight size={14} /></Link>
            </div>
            <motion.div
              initial={startShown ? false : "hidden"}
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
              variants={{ hidden: {}, show: { transition: { staggerChildren: STAGGER } } }}
              className="no-scrollbar -mx-[var(--gutter)] mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 md:mx-0 md:grid md:grid-cols-4 md:gap-7 md:overflow-visible md:px-0"
            >
              {data.list.map((p) => (
                <motion.div key={p.id} className="w-[64vw] shrink-0 snap-start sm:w-[40vw] md:w-auto" variants={LIFT}>
                  <ProductCard product={p} sizes="(max-width: 640px) 64vw, (max-width: 768px) 40vw, (min-width: 1520px) 330px, 22vw" />
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
