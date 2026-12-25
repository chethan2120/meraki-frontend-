import Link from "next/link";
import { SmartImage } from "../ui/SmartImage";
import { ImageReveal } from "../motion/Parallax";

/**
 * The admin's "offer_top" image, shown whole (its words are part of the picture).
 * Not rendered at all while no offer is uploaded.
 */
export function OfferBanner({ image }: { image: string | null }) {
  if (!image) return null;
  return (
    <section className="container-lux py-12 md:py-16">
      <ImageReveal className="overflow-hidden">
        <Link href="/shop?type=perfume" className="block">
          <SmartImage src={image} alt="Current offer" sizes="(min-width: 1520px) 1392px, 92vw" className="aspect-[21/9] w-full" />
        </Link>
      </ImageReveal>
    </section>
  );
}
