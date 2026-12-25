"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { isLiveType, priceLabel, searchProducts, signaturePicks, sizeLabel } from "@/lib/catalog";
import { lookFor } from "@/lib/data/style";
import { CloseIcon, SearchIcon, ArrowRight } from "../ui/Icons";
import { SmartImage } from "../ui/SmartImage";
import { useLenis } from "../motion/SmoothScroll";
import type { Product } from "@/lib/types";

// suggestions to try; soap and candles only while those lines are on the website
const TRY = ["Saffron", "Oud", "Rose", "Vanilla", "Citrus", "Minis", ...(isLiveType("soaps") ? ["Soap"] : []), ...(isLiveType("candles") ? ["Candles"] : [])];
const ease = [0.22, 1, 0.36, 1] as const;
const curtain = [0.76, 0, 0.24, 1] as const;

/**
 * Search, as a full page of paper drawn down over the site: one large Bodoni line to type
 * into, suggestions set as an index, and the matches as photographs on their own colour.
 */
export function SearchOverlay() {
  const { searchOpen, setSearchOpen, products } = useStore();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();

  const results = useMemo(() => searchProducts(products, q), [products, q]);
  const signature = useMemo(() => signaturePicks(products, 4), [products]);

  useEffect(() => setSearchOpen(false), [pathname, setSearchOpen]);
  useEffect(() => {
    if (searchOpen) { lenis?.stop(); setTimeout(() => input.current?.focus(), 250); } else { lenis?.start(); }
  }, [searchOpen, lenis]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [setSearchOpen]);

  const term = q.trim();
  const heading = results.length > 8 ? `Top results for “${term}”` : `${results.length} result${results.length === 1 ? "" : "s"} for “${term}”`;

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          role="dialog" aria-modal aria-label="Search Meraki Blends"
          data-lenis-prevent
          className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-paper"
          initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.85, ease: curtain }}
        >
          <div className="container-lux pb-20">
            {/* bar */}
            <div className="flex h-[68px] items-center justify-between border-b border-line xl:h-[78px]">
              <span className="flex items-center gap-3 text-[0.64rem] font-semibold uppercase tracking-[0.26em] text-ink-soft">
                <span aria-hidden className="stripes h-3 w-5 [--stripe:2.5px]" />
                Meraki Blends
              </span>
              <button onClick={() => setSearchOpen(false)} className="group flex items-center gap-4" aria-label="Close search">
                <kbd className="hidden border border-line px-2 py-1 font-sans text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-muted md:inline">Esc</kbd>
                <span className="grid h-11 w-11 place-items-center border border-line-strong text-ink transition-colors duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                  <CloseIcon size={20} />
                </span>
              </button>
            </div>

            {/* title */}
            <motion.div
              className="grid gap-5 pt-12 md:grid-cols-12 md:items-end md:pt-16"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 1, ease }}
            >
              <h2 className="display t-2 md:col-span-7">Search <em>Meraki Blends</em></h2>
              <p className="lead md:col-span-5 md:pb-2">Search perfumes and minis by name or note.</p>
            </motion.div>

            {/* the line to type into */}
            <motion.form
              onSubmit={(e) => { e.preventDefault(); if (term) router.push(`/shop?q=${encodeURIComponent(term)}`); }}
              className="relative mt-10 md:mt-14"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 1, ease }}
            >
              <SearchIcon size={30} className="absolute left-0 top-1/2 -translate-y-1/2 text-gold" />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name or note"
                aria-label="Search by name or note"
                className="w-full border-0 border-b border-line-strong bg-transparent py-5 pl-12 pr-14 font-display text-[clamp(1.9rem,5.2vw,4.4rem)] leading-[1.1] tracking-[-0.015em] text-ink placeholder:italic placeholder:text-faint/70 focus:outline-none md:pl-16"
              />
              <AnimatePresence>
                {term && (
                  <motion.button
                    type="button"
                    onClick={() => { setQ(""); input.current?.focus(); }}
                    aria-label="Clear search"
                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute right-0 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center border border-line text-muted transition-colors hover:border-ink hover:text-ink"
                  >
                    <CloseIcon size={16} />
                  </motion.button>
                )}
              </AnimatePresence>
              <motion.span aria-hidden className="absolute bottom-0 left-0 h-px w-full origin-left bg-ink" initial={{ scaleX: 0 }} animate={{ scaleX: term ? 1 : 0 }} transition={{ duration: 0.9, ease: curtain }} />
            </motion.form>

            <div className="mt-12 min-h-[300px] md:mt-16">
              {!term ? (
                <motion.div
                  className="grid gap-14 lg:grid-cols-12 lg:gap-10"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55, duration: 0.8 }}
                >
                  <div className="lg:col-span-3">
                    <p className="eyebrow mb-6">Try</p>
                    <ul className="flex flex-wrap gap-x-7 gap-y-2 lg:flex-col lg:gap-y-0">
                      {TRY.map((t, i) => (
                        <motion.li key={t} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.045, duration: 0.7, ease }}>
                          <button onClick={() => setQ(t)} className="group flex items-baseline gap-3 py-1 text-left lg:py-1.5">
                            <span className="numeral w-5 text-[0.85rem]">{String(i + 1).padStart(2, "0")}</span>
                            <span className="font-display text-[1.55rem] leading-tight text-ink transition-[color,transform] duration-500 group-hover:translate-x-1.5 group-hover:text-gold-deep lg:text-[1.9rem]">{t}</span>
                          </button>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                  <div className="lg:col-span-9 lg:border-l lg:border-line lg:pl-10">
                    <p className="eyebrow mb-6">Signature perfumes</p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4 sm:gap-x-6">
                      {signature.map((p, i) => <ResultCard key={p.id} p={p} i={i} />)}
                    </div>
                  </div>
                </motion.div>
              ) : results.length ? (
                <div>
                  <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-5">
                    <p className="eyebrow">{heading}</p>
                    <Link href={`/shop?q=${encodeURIComponent(term)}`} className="link-lux">See all results <ArrowRight size={14} /></Link>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
                    {results.slice(0, 8).map((p, i) => <ResultCard key={p.id} p={p} i={i} />)}
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-2xl py-14 text-center">
                  <span aria-hidden className="stripes mx-auto mb-8 block h-[6px] w-20 [--stripe:4px]" />
                  <p className="font-display text-[clamp(1.5rem,2.6vw,2.2rem)] italic leading-snug text-ink-soft">
                    Nothing matches “{term}”. Try a note such as oud, rose or citrus.
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ResultCard({ p, i }: { p: Product; i: number }) {
  const tint = lookFor(p.slug).tint;
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.045, duration: 0.7, ease }}>
      <Link href={`/product/${p.slug}`} className="group block">
        <div className="relative aspect-[4/5] overflow-hidden" style={{ backgroundColor: tint }}>
          <SmartImage
            src={p.image_url}
            alt={p.pack_label ? `${p.name} (${p.pack_label})` : p.name}
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 18vw"
            tone={tint}
            className="h-full w-full"
            imgClassName="group-hover:scale-[1.05]"
          />
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-ink transition-transform duration-700 ease-[var(--ease-curtain)] group-hover:scale-x-100" />
        </div>
        <p className="name-caps mt-4 text-[0.9rem] transition-colors duration-500 group-hover:text-gold-deep">{p.name}</p>
        {p.pack_label && <p className="mt-0.5 text-[0.58rem] font-bold uppercase tracking-[0.24em] text-gold-deep">{p.pack_label}</p>}
        <p className="mt-1 text-[0.8rem] text-muted">{[sizeLabel(p), priceLabel(p)].filter(Boolean).join(" · ")}</p>
      </Link>
    </motion.div>
  );
}
