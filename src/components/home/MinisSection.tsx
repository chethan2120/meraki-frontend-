"use client";

import Link from "next/link";
import type { Product } from "@/lib/types";
import { priceLabel, sizeLabel } from "@/lib/catalog";
import { SmartImage, imageRatio } from "../ui/SmartImage";
import { SectionHeading } from "../ui/SectionHeading";
import { ImageReveal } from "../motion/Parallax";
import { Reveal } from "../motion/Reveal";
import { ArrowRight } from "../ui/Icons";

/**
 * The minis: one photograph, and the packs listed beside it like a price list. On wide screens
 * the photograph is exactly as tall as the list, so the section sits in one screen.
 */
export function MinisSection({ minis }: { minis: Product[] }) {
  return (
    <section className="relative py-20 md:py-28 lg:py-16 short:py-9">
      <div className="container-lux grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="relative lg:col-span-5">
          <div className="frame-marks h-full">
            <ImageReveal from="left" className="relative aspect-[4/5] h-full overflow-hidden lg:aspect-auto lg:min-h-[460px]">
              <SmartImage
                src="/images/products/meraki-perfume-minis-pack-of-12-1.webp"
                alt="Meraki Blends perfume minis beside their striped box"
                sizes="(max-width: 1024px) 92vw, 40vw"
                className="h-full w-full"
              />
            </ImageReveal>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:self-center">
          <SectionHeading
            index="04"
            eyebrow="Perfume minis"
            title="*Minis*"
            size="t-1"
            intro="10 ml bottles of our eau de parfum, in packs of 4, 6 or 12. You choose the perfumes that go in each pack: a small way to try a scent before a full bottle."
          />
          <ul className="mt-8 border-t border-line short:mt-6">
            {minis.map((p, i) => (
              <Reveal as="li" key={p.id} delay={i * 0.06} y={16} className="border-b border-line">
                <Link href={`/product/${p.slug}`} className="group flex items-center gap-5 py-2.5 short:py-1.5">
                  {/* the photo in its own shape, so the whole bottle shows, cap and base */}
                  <span className="block w-[3.25rem] shrink-0 short:w-11" style={{ aspectRatio: imageRatio(p.image_url) ?? 0.8 }}>
                    <SmartImage
                      src={p.image_url}
                      alt=""
                      sizes="80px"
                      className="h-full w-full"
                      imgClassName="transition-transform duration-[1400ms] ease-[var(--ease-lux)] group-hover:scale-110"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="name-caps block text-[0.9rem] transition-colors duration-500 group-hover:text-gold-deep md:text-[1rem]">{p.name}</span>
                    <span className="mt-1.5 block text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-gold-deep">{p.pack_label ?? sizeLabel(p)}</span>
                  </span>
                  <span className="text-[0.95rem] tabular-nums text-ink">{priceLabel(p)}</span>
                  <ArrowRight size={14} className="-translate-x-1 text-gold opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
                </Link>
              </Reveal>
            ))}
          </ul>
          <Reveal delay={0.2}>
            <Link href="/shop?type=minis" className="btn btn-primary mt-8 short:mt-6">Shop all minis <ArrowRight size={14} /></Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
