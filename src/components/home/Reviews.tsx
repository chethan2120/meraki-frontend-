import Link from "next/link";
import type { Review } from "@/lib/data/reviews";
import { SectionHeading } from "../ui/SectionHeading";
import { Rail, Reveal } from "../motion/Reveal";

/**
 * Reviews from customers, as quotations on paper. It renders nothing while there are none: the
 * client has confirmed no reviews yet, and none may be made up (see lib/data/reviews.ts).
 * A rating is shown only when the review carries one.
 */
const stars = (n: number) => Math.max(0, Math.min(5, Math.round(n)));

export function Reviews({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null;
  return (
    <section className="container-lux py-14 md:py-20" aria-label="Reviews">
      <SectionHeading eyebrow="Reviews" title="In their *words*" size="t-2" />
      <Rail as="ul" className="no-scrollbar -mx-[var(--gutter)] mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:px-0">
        {reviews.slice(0, 6).map((r, i) => (
          <Reveal as="li" key={r.id} delay={0.06 * (i % 3)} y={18} className="w-[78vw] shrink-0 snap-start sm:w-[46vw] md:w-auto">
            <figure className="flex h-full flex-col border border-line bg-paper p-7 md:p-9">
              {r.rating != null && (
                <p className="text-[0.85rem] tracking-[0.2em] text-gold" role="img" aria-label={`Rated ${r.rating} out of 5`}>
                  {"★".repeat(stars(r.rating))}
                  <span className="text-line-strong">{"★".repeat(5 - stars(r.rating))}</span>
                </p>
              )}
              <blockquote className="mt-5 flex-1 font-display text-[1.3rem] leading-[1.45] text-ink">“{r.body}”</blockquote>
              <figcaption className="mt-7 border-t border-line pt-5 text-[0.82rem] text-muted">
                <span className="font-semibold text-ink">{r.author_name}</span>
                {r.city && <span>, {r.city}</span>}
                {r.product_slug && r.product_name && (
                  <Link href={`/product/${r.product_slug}`} className="ulink mt-1 block text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                    {r.product_name}
                  </Link>
                )}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </Rail>
    </section>
  );
}
