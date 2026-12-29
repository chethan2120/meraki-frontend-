import clsx from "clsx";
import type { ReactNode } from "react";
import type { PageHeroSlide, PageKey } from "@/lib/types";
import { getPageHero } from "@/lib/api";
import { SplitText } from "../motion/SplitText";
import { Reveal } from "../motion/Reveal";
import { Eyebrow } from "./SectionHeading";
import { PanoramaBand } from "./PanoramaBand";
import { CoverPicture, Triptych } from "./PageHeroArt";

/**
 * Inner-page header, magazine style: the label and a large Didone title, the intro set
 * to one side, then the page's header pictures (admin: page heroes).
 * Pass `page` to use that page's admin images, or `slides` directly; `band={false}` for text only.
 *
 * `look` gives each page its own opening from the same uploads:
 * - "band": a letterbox band under the title (the default)
 * - "plate": the band set like a plate in a book, with a caption row to pick the picture
 * - "cover": a tall framed print beside the title; `flip` puts it on the left
 * - "triptych": three tall windows, each framing one of the pictures whole, that take turns and drift apart on scroll
 */
export async function PageHero({
  eyebrow, title, intro, actions, children, align = "split", crumbs, page, slides, band = true, index, look = "band", flip = false,
}: {
  eyebrow?: string; title: string; intro?: ReactNode; actions?: ReactNode; children?: ReactNode;
  align?: "split" | "center"; crumbs?: ReactNode; page?: PageKey; slides?: PageHeroSlide[]; band?: boolean;
  look?: "band" | "plate" | "cover" | "triptych"; flip?: boolean;
  /** Kept for older callers; the band uses the page hero images instead. */
  image?: string; imageAlt?: string; index?: string;
}) {
  const center = align === "center";
  const pics = band ? slides ?? (await getPageHero(page ?? "default")) : [];

  if (look === "cover" && pics.length > 0) {
    return (
      <section className="relative">
        <div className="container-lux relative pb-16 pt-10 md:pb-24 md:pt-14">
          {crumbs && <Reveal className="mb-10">{crumbs}</Reveal>}
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className={clsx("lg:col-span-6", flip ? "lg:order-2 lg:col-start-7" : "lg:col-start-1")}>
              {eyebrow && (
                <Reveal className="mb-7">
                  <Eyebrow index={index}>{eyebrow}</Eyebrow>
                </Reveal>
              )}
              <SplitText as="h1" text={title} immediate delay={0.1} className="display t-1 text-balance" />
              {intro && <Reveal delay={0.3} className="mt-8 max-w-xl"><div className="lead">{intro}</div></Reveal>}
              {actions && <Reveal delay={0.45} className="mt-9 flex flex-wrap gap-3">{actions}</Reveal>}
              {children}
            </div>
            <CoverPicture
              slides={pics}
              className={clsx("lg:col-span-5", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-8")}
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={clsx("relative", look === "triptych" && "pb-10")}>
      <div className={clsx("container-lux relative pb-14 pt-10 md:pb-20 md:pt-16", center && "text-center")}>
        {crumbs && <Reveal className={clsx("mb-10", center && "flex justify-center")}>{crumbs}</Reveal>}
        <div className={clsx(!center && "grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-16")}>
          <div className={clsx(center ? "mx-auto max-w-4xl" : "lg:col-span-7")}>
            {eyebrow && (
              <Reveal className="mb-7">
                <Eyebrow index={index} center={center}>{eyebrow}</Eyebrow>
              </Reveal>
            )}
            <SplitText as="h1" text={title} immediate delay={0.1} className="display t-1 text-balance" />
          </div>
          {(intro || actions || children) && (
            <div className={clsx(center ? "mx-auto mt-8 max-w-2xl" : "lg:col-span-5 lg:pb-3")}>
              {intro && <Reveal delay={0.3}><div className={clsx("lead", center && "mx-auto")}>{intro}</div></Reveal>}
              {actions && <Reveal delay={0.45} className={clsx("mt-9 flex flex-wrap gap-3", center && "justify-center")}>{actions}</Reveal>}
              {children}
            </div>
          )}
        </div>
      </div>
      {pics.length > 0 &&
        (look === "triptych" ? (
          <Triptych slides={pics} />
        ) : (
          <PanoramaBand slides={pics} plate={look === "plate"} />
        ))}
    </section>
  );
}
