import clsx from "clsx";
import type { ReactNode } from "react";
import { SplitText } from "../motion/SplitText";
import { Reveal } from "../motion/Reveal";

/** The eyebrow line used above headings: an italic numeral, a gold rule, a small-caps label. */
export function Eyebrow({ index, children, center, className }: { index?: string; children: ReactNode; center?: boolean; className?: string }) {
  return (
    <div className={clsx("flex items-center gap-4", center && "justify-center", className)}>
      {index && <span className="numeral text-[1.05rem] leading-none">{index}</span>}
      <span className="h-px w-10 bg-gold/60" />
      <span className="eyebrow">{children}</span>
      {center && <span className="h-px w-10 bg-gold/60" />}
    </div>
  );
}

/**
 * Section heading. Wrap words of `title` in *asterisks* for the gold italic accent.
 * With `action`, the action sits at the right on wide screens.
 */
export function SectionHeading({
  eyebrow, index, title, intro, align = "left", action, className, as = "h2", size = "t-2",
}: {
  eyebrow?: string; index?: string; title: string; intro?: ReactNode; align?: "left" | "center"; action?: ReactNode;
  className?: string; as?: "h1" | "h2"; size?: "t-1" | "t-2" | "t-3";
}) {
  const center = align === "center";
  return (
    <div className={clsx("flex flex-col gap-7", !center && action && "md:flex-row md:items-end md:justify-between", center && "items-center text-center", className)}>
      <div className={clsx("max-w-3xl", center && "mx-auto")}>
        {(eyebrow || index) && (
          <Reveal className="mb-6">
            <Eyebrow index={index} center={center}>{eyebrow}</Eyebrow>
          </Reveal>
        )}
        <SplitText as={as} text={title} className={clsx("display text-balance", size)} />
        {intro && <Reveal delay={0.15}><div className={clsx("lead mt-6 max-w-xl", center && "mx-auto")}>{intro}</div></Reveal>}
      </div>
      {action && <Reveal delay={0.2} className="shrink-0">{action}</Reveal>}
    </div>
  );
}
