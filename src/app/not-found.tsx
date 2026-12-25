import Link from "next/link";
import { SmartImage } from "@/components/ui/SmartImage";
import { ImageReveal } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRight } from "@/components/ui/Icons";

export default function NotFound() {
  return (
    <section className="container-lux grid min-h-[74vh] items-center gap-14 py-14 md:py-20 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-6">
        <Reveal>
          <p className="display text-gilded text-[clamp(7rem,21vw,17rem)] leading-[0.8] tracking-[-0.045em]">404</p>
        </Reveal>
        <Reveal delay={0.1}>
          <span aria-hidden className="stripes stripe-band mt-10 block w-28" />
        </Reveal>
        <Reveal delay={0.15}>
          <h1 className="display t-2 mt-8 text-balance">Oops! Page not <em>found</em></h1>
        </Reveal>
        <Reveal delay={0.25}>
          <Link href="/" className="btn btn-primary mt-10">Return to Home <ArrowRight size={15} /></Link>
        </Reveal>
      </div>

      <div className="lg:col-span-5 lg:col-start-8">
        {/* a 2:3 frame for the tall photo, so the gold cap and the base both show */}
        <div className="frame-marks mx-auto w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[440px]">
          <ImageReveal className="relative aspect-[2/3] overflow-hidden">
            <SmartImage
              src="/images/editorial/osm.webp"
              alt="A bottle of OSM, its striped label and gold cap lit by warm evening light"
              priority
              sizes="(max-width: 1024px) 80vw, 440px"
              className="h-full w-full"
            />
          </ImageReveal>
        </div>
      </div>
    </section>
  );
}
