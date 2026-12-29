import Link from "next/link";
import type { OfferPicture } from "@/lib/types";
import { imageRatio } from "@/lib/images";
import { SmartImage } from "../ui/SmartImage";
import { ImageReveal } from "../motion/Parallax";

/**
 * A banner uploaded in Admin → Home page, shown whole in its own shape (its words are part of the picture).
 * Not rendered at all while there is none.
 */
export function OfferBanner({ offer }: { offer: OfferPicture | null }) {
  if (!offer) return null;
  return (
    <section className="container-lux py-12 md:py-16">
      <ImageReveal className="overflow-hidden">
        <Link href={offer.href} className="block">
          <div style={{ aspectRatio: imageRatio(offer.image) ?? 21 / 9 }}>
            <SmartImage src={offer.image} alt={offer.alt} sizes="(min-width: 1520px) 1392px, 92vw" className="h-full w-full" />
          </div>
        </Link>
      </ImageReveal>
    </section>
  );
}
