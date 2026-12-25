"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { ProductCard } from "../shop/ProductCard";
import { SectionHeading } from "../ui/SectionHeading";
import { ArrowRight } from "../ui/Icons";
import { LIFT } from "./timing";
import { useReduceAtMount } from "@/components/motion/useReduce";

const TABS = [
  { key: "signature", label: "Signature", link: "Shop all perfume", href: "/shop?type=perfume" },
  { key: "men", label: "For him", link: "Shop perfume for him", href: "/shop?collection=men" },
  { key: "women", label: "For her", link: "Shop perfume for her", href: "/shop?collection=women" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

/** "Our perfumes": three lists to switch between (Signature, For him, For her), eight at most. */
export function PerfumeShowcase({ lists, from }: { lists: Record<TabKey, Product[]>; from: string }) {
  const [tab, setTab] = useState<TabKey>("signature");
  const active = TABS.find((t) => t.key === tab)!;
  const startShown = useReduceAtMount();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = lists[tab].slice(0, 8);

  // the arrow keys move between the tabs, as a tab list should
  const onKey = (e: KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (i + step + TABS.length) % TABS.length;
    setTab(TABS[n].key);
    tabRefs.current[n]?.focus();
  };

  return (
    <section className="relative bg-porcelain py-24 md:py-32">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
      <div className="container-lux">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading index="02" eyebrow="Eau de parfum" title="Our *perfumes*" size="t-1" intro={<>Eau de parfum in 100 ml and 50 ml bottles, from {from} for 50 ml.</>} />

          <div className="flex flex-col gap-6 lg:items-end">
            <div role="tablist" aria-label="Perfume lists" className="flex gap-7 border-b border-line sm:gap-10">
              {TABS.map((t, i) => (
                <button
                  key={t.key}
                  ref={(el) => { tabRefs.current[i] = el; }}
                  id={`perfume-tab-${t.key}`}
                  role="tab"
                  aria-selected={tab === t.key}
                  aria-controls="perfume-panel"
                  tabIndex={tab === t.key ? 0 : -1}
                  onClick={() => setTab(t.key)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={clsx(
                    "relative pb-3.5 font-display text-[1.35rem] leading-none transition-colors duration-500 sm:text-[1.6rem]",
                    tab === t.key ? "text-ink" : "text-faint hover:text-ink-soft",
                  )}
                >
                  {t.label}
                  <sup className="ml-1 align-super font-sans text-[0.55rem] font-semibold tracking-[0.1em] text-gold">{lists[t.key].slice(0, 8).length}</sup>
                  {tab === t.key && (
                    <motion.span layoutId="perfume-tab" className="absolute inset-x-0 -bottom-px h-px bg-ink" transition={{ type: "spring", stiffness: 380, damping: 36 }} />
                  )}
                </button>
              ))}
            </div>
            <Link href={active.href} className="link-lux self-start lg:self-end">{active.link} <ArrowRight size={14} /></Link>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            id="perfume-panel"
            role="tabpanel"
            aria-labelledby={`perfume-tab-${tab}`}
            initial={startShown ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.08 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
            className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:mt-16 md:grid-cols-3 md:gap-x-7 md:gap-y-14 lg:grid-cols-4"
          >
            {shown.map((p) => (
              <motion.div key={p.id} variants={LIFT}>
                {/* below the fold: these load lazily, so the hero keeps the bandwidth */}
                <ProductCard product={p} sizes="(max-width: 768px) 46vw, (max-width: 1024px) 31vw, (min-width: 1520px) 330px, 22vw" />
              </motion.div>
            ))}
            {/* a closing tile fills the row's last place and leads on to the full list */}
            {shown.length > 0 && shown.length % 4 !== 0 && (
              <motion.div className="hidden lg:block" variants={LIFT}>
                <Link href={active.href} className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden border border-line bg-paper p-8">
                  <span aria-hidden className="stripes absolute inset-x-0 top-0 h-[6px] [--stripe:5px]" />
                  <span className="eyebrow mt-4">Eau de parfum</span>
                  <span>
                    <span className="display block text-[2.1rem] leading-[1.05] transition-colors duration-500 group-hover:text-burgundy">{active.link}</span>
                    <span className="mt-6 inline-grid h-12 w-12 place-items-center border border-line-strong transition-colors duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                      <ArrowRight size={16} />
                    </span>
                  </span>
                </Link>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

