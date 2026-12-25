import { hampersShop, waLink } from "@/lib/data/site";
import { HamperGallery } from "../ui/HamperGallery";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../motion/Reveal";
import { WhatsAppIcon } from "../ui/Icons";

/** Gift hampers are made to order on WhatsApp: no price, no checkout. Reached by /shop#hampers. */
export function ShopHampers() {
  return (
    <section id="hampers" className="relative mt-32 scroll-mt-[76px] bg-champagne md:mt-44 xl:scroll-mt-[100px]">
      <div className="container-lux grid gap-14 pb-20 pt-24 md:pb-28 md:pt-32 lg:grid-cols-12 lg:gap-10">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:col-span-4 lg:self-start">
          <SectionHeading
            eyebrow="Gifting"
            title="Gift *hampers*"
            intro="Perfume, handmade soap and candles, packed in a box. Each hamper is put together to order: tell us the occasion and your budget on WhatsApp."
          />
          <Reveal delay={0.25} className="mt-10">
            <a href={waLink("Hello Meraki Blends, I would like to order a gift hamper.")} target="_blank" rel="noopener" className="btn btn-primary">
              <WhatsAppIcon size={17} /> Plan a hamper on WhatsApp
            </a>
          </Reveal>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <HamperGallery items={hampersShop} />
        </div>
      </div>
    </section>
  );
}
