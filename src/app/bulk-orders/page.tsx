import type { Metadata } from "next";
import { bulk } from "@/lib/data/site";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DrawnSteps } from "@/components/brand/DrawnSteps";
import { ContactForm } from "@/components/forms/ContactForm";
import { BulkOrders } from "@/components/home/BulkOrders";

export const metadata: Metadata = {
  title: { absolute: "Bulk & Corporate Perfume Orders" },
  description:
    "Order Meraki Blends perfume and minis in bulk for your company: gifts for clients and teams, events and Diwali gifting. Tell us what you need, and we will reply with prices and a delivery date.",
};

// How an order runs. Nothing here promises a price, a discount or a minimum quantity.
const steps = [
  { title: "Tell us what you need", text: "How many bottles, which perfumes or minis, and the date you need them by." },
  { title: "We confirm", text: "We reply on WhatsApp or by email with prices and a delivery date." },
  { title: "We pack and deliver", text: "From our store in Nagpur, delivered across India." },
];

/** Bulk orders for companies (the client, December 2026): what they are for, how they run, and an enquiry form. */
export default function BulkOrdersPage() {
  return (
    <>
      <PageHero
        look="plate"
        eyebrow="For companies"
        title="Bulk *orders*"
        intro="Meraki Blends perfume and minis in quantity, for your clients, your team and your events."
      />

      <BulkOrders onPage />

      <section className="border-t border-line bg-porcelain py-14 md:py-20">
        <div className="container-lux grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="How it works" title="Three *steps*" />
            <div className="mt-12 md:mt-16">
              <DrawnSteps steps={steps} />
            </div>
          </div>
          <div id="enquiry" className="scroll-mt-28 lg:col-span-6 lg:col-start-7">
            <SectionHeading eyebrow="Enquiry" title="Tell us about *your order*" />
            <div className="mt-10 md:mt-12">
              <ContactForm
                source="bulk-orders"
                subject="Bulk order"
                hint="How many bottles, which perfumes or minis, and the date you need them by"
                waText={bulk.waText}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
