"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
import { SplitText } from "../motion/SplitText";
import { Reveal } from "../motion/Reveal";
import { useLenis } from "../motion/SmoothScroll";
import { Breadcrumb } from "../ui/Breadcrumb";
import { ChevronDown } from "../ui/Icons";

export interface PolicySection {
  id: string;
  title: string;
  body: ReactNode;
}

const ease = [0.22, 1, 0.36, 1] as const;
const curtain = [0.76, 0, 0.24, 1] as const;

/** "4. Payment Terms" → { n: "4", text: "Payment Terms" }. The words themselves are never changed. */
const splitTitle = (t: string) => {
  const m = t.match(/^(\d+)\.\s+(.*)$/);
  return m ? { n: m[1], text: m[2] } : { n: null, text: t };
};

/** The last word of the page title is set in the gold italic. */
const accent = (t: string) => {
  const words = t.split(" ");
  return words.length > 1 ? `${words.slice(0, -1).join(" ")} *${words[words.length - 1]}*` : t;
};

/**
 * Long-form policy layout, set like a printed booklet: the title large, the dates in small
 * capitals, a numbered contents list that follows the reader, and the full text in a calm
 * reading column. A hairline of gold along the top of the window shows how far one has read.
 */
export function PolicyPage({ title, intro, sections }: { title: string; intro: ReactNode; sections: PolicySection[] }) {
  const lenis = useLenis();
  const [active, setActive] = useState(sections[0]?.id);
  const [tocOpen, setTocOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: body, offset: ["start 0.8", "end 0.9"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-25% 0px -65% 0px" },
    );
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [sections]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setTocOpen(false);
    history.replaceState(null, "", `#${id}`);
    if (lenis) lenis.scrollTo(el, { offset: -120, duration: 1.3 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  const activeIndex = Math.max(0, sections.findIndex((s) => s.id === active));

  return (
    <article className="relative">
      {/* reading progress */}
      <motion.span aria-hidden className="fixed inset-x-0 top-0 z-[41] h-[2px] origin-left bg-gold" style={{ scaleX: progress }} />

      {/* ---------- title ---------- */}
      <header className="container-lux pt-8 md:pt-14">
        <Reveal><Breadcrumb items={[{ label: "Home", href: "/" }, { label: title }]} /></Reveal>
        <div className="mt-10 grid gap-8 border-b border-line pb-12 md:mt-14 md:pb-16 lg:grid-cols-12 lg:items-end">
          <SplitText as="h1" immediate delay={0.1} text={accent(title)} className="display t-1 text-balance lg:col-span-8" />
          <Reveal delay={0.3} className="lg:col-span-4 lg:pb-2 lg:text-right">
            <p className="inline-flex items-center gap-3 text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-ink-soft">
              <span aria-hidden className="h-px w-8 bg-gold" />
              Last updated: May 2025 · Effective: May 2025
            </p>
          </Reveal>
        </div>
      </header>

      <div className="container-lux grid gap-10 pb-12 pt-10 md:pt-14 lg:grid-cols-12 lg:gap-10 lg:pt-20">
        {/* ---------- contents ---------- */}
        <aside className="lg:col-span-4 xl:col-span-3">
          {/* phones and tablets: a folding list */}
          <div className="border border-line lg:hidden">
            <button onClick={() => setTocOpen((v) => !v)} aria-expanded={tocOpen} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
              <span className="flex items-baseline gap-3">
                <span className="eyebrow">Contents</span>
                <span className="numeral text-[0.95rem]">{splitTitle(sections[activeIndex]?.title ?? "").n ?? ""}</span>
              </span>
              <ChevronDown size={18} className={clsx("transition-transform duration-500", tocOpen && "rotate-180")} />
            </button>
            <AnimatePresence initial={false}>
              {tocOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden border-t border-line">
                  <Toc sections={sections} active={active} onGo={go} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* desktop: the index stays beside the text */}
          <nav aria-label="Contents" className="sticky top-32 hidden lg:block">
            <div className="mb-5 flex items-baseline justify-between">
              <p className="eyebrow">Contents</p>
              <p className="text-[0.68rem] tabular-nums text-muted">
                <span className="numeral text-[0.95rem]">{activeIndex + 1}</span> / {sections.length}
              </p>
            </div>
            <div data-lenis-prevent className="no-scrollbar max-h-[calc(100svh-12rem)] overflow-y-auto">
              <Toc sections={sections} active={active} onGo={go} desktop />
            </div>
          </nav>
        </aside>

        {/* ---------- the text ---------- */}
        <div ref={body} className="min-w-0 lg:col-span-8 lg:col-start-5 xl:col-span-7 xl:col-start-6">
          <Reveal>
            <div className="max-w-[46rem] font-display text-[clamp(1.3rem,1.9vw,1.7rem)] leading-[1.45] text-ink [&_p]:m-0">{intro}</div>
          </Reveal>
          <span aria-hidden className="stripes mt-12 block h-[6px] w-24 [--stripe:4px]" />

          <div className="prose-lux max-w-[46rem]">
            {sections.map((s) => {
              const { n, text } = splitTitle(s.title);
              return (
                <section key={s.id} id={s.id} className="scroll-mt-32 border-t border-line pb-4 pt-12 first:mt-12 first:border-t-0 first:pt-0">
                  <Reveal y={20} amount={0.05}>
                    <h2 className="!mb-6 !mt-0 flex items-baseline gap-4 !text-[clamp(1.6rem,2.3vw,2.2rem)] !leading-[1.12]">
                      {n && <span className="numeral shrink-0 text-[0.85em]">{n}.</span>}{n && " "}
                      <span>{text}</span>
                    </h2>
                    <div className="text-[1rem] leading-[1.85] [&>*:first-child]:mt-0">{s.body}</div>
                  </Reveal>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}

function Toc({ sections, active, onGo, desktop }: { sections: PolicySection[]; active?: string; onGo: (id: string) => void; desktop?: boolean }) {
  return (
    <ol className={clsx(desktop ? "border-t border-line" : "py-2")}>
      {sections.map((s) => {
        const { n, text } = splitTitle(s.title);
        const on = active === s.id;
        return (
          <li key={s.id} className={clsx(desktop && "border-b border-line")}>
            <button
              onClick={() => onGo(s.id)}
              aria-current={on ? "true" : undefined}
              className={clsx("group relative flex w-full items-baseline gap-3 text-left text-[0.86rem] leading-snug", desktop ? "py-3 pl-4 pr-2" : "px-5 py-2.5")}
            >
              {desktop && on && <motion.span layoutId="policy-toc" className="absolute inset-y-0 left-0 w-[2px] bg-ink" transition={{ duration: 0.6, ease: curtain }} />}
              {n && <span className={clsx("numeral w-6 shrink-0 text-[0.95rem] leading-none", !on && "!text-gold-light")}>{n}</span>}
              <span className={clsx("transition-colors duration-500", on ? "text-ink" : "text-muted group-hover:text-ink")}>{text}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
