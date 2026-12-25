import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { business, waLink } from "@/lib/data/site";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ContactForm } from "@/components/forms/ContactForm";
import { ArrowRight, ArrowUpRight, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/ui/Icons";

// Part 6: claim to confirm with client ("franchise opportunities" is not offered elsewhere on the site).
export const metadata: Metadata = {
  title: { absolute: "Contact Us — Enquiries & Customer Support" },
  description:
    "Get in touch with Meraki Blends. Send us an enquiry about our luxury perfumes, gifting, bulk orders, or franchise opportunities. We reply within 24 hours.",
};

export default function ContactPage() {
  const ways = [
    { label: "WhatsApp", value: business.phone, href: waLink(), external: true, icon: <WhatsAppIcon size={20} /> },
    { label: "Call", value: business.phone, href: business.phoneHref, external: false, icon: <PhoneIcon size={20} /> },
    { label: "Email", value: business.email, href: `mailto:${business.email}`, external: false, icon: <MailIcon size={20} /> },
  ];

  return (
    <>
      <PageHero
        page="contact"
        look="plate"
        title="Contact *us*"
        intro="Questions about a perfume, an order, or a bulk order for your company. Message us on WhatsApp, call, or write to us below."
      />

      {/* The three ways to reach the shop, set as one editorial row */}
      <section className="container-lux pt-14 md:pt-20" aria-label="Ways to reach us">
        <ul className="grid border-y border-line-strong lg:grid-cols-3">
          {ways.map((w, i) => (
            <Reveal as="li" key={w.label} delay={i * 0.08} className={clsx(i > 0 && "border-t border-line lg:border-l lg:border-t-0")}>
              <a
                href={w.href}
                {...(w.external ? { target: "_blank", rel: "noopener" } : {})}
                className="group relative flex h-full flex-col justify-between gap-12 overflow-hidden px-1 py-9 sm:px-6 lg:px-10 lg:py-12"
              >
                <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-champagne transition-transform duration-700 ease-[var(--ease-curtain)] group-hover:scale-y-100" />
                <span className="relative flex items-center justify-between">
                  <span className="flex items-center gap-4">
                    <span aria-hidden className="font-display text-[1.05rem] italic text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <span aria-hidden className="h-px w-8 bg-gold/60" />
                    <span className="eyebrow">{w.label}</span>
                  </span>
                  <span className="text-gold-deep">{w.icon}</span>
                </span>
                <span className="relative flex items-end justify-between gap-6">
                  <span className="display break-words text-[clamp(1.5rem,2.2vw,2.15rem)] leading-tight">{w.value}</span>
                  <ArrowUpRight size={20} className="mb-1 shrink-0 text-ink transition-transform duration-500 ease-[var(--ease-lux)] group-hover:-translate-y-1 group-hover:translate-x-1" />
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Write to us, beside the store */}
      <section className="container-lux pb-6 pt-24 md:pt-32">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <SectionHeading title="Write to us" intro="Leave your number and email, and tell us what you are looking for. We read every message." />
            <Reveal delay={0.1} className="mt-12">
              <ContactForm source="/contact" />
            </Reveal>
          </div>

          <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9 lg:self-start" aria-labelledby="the-store">
            <Reveal className="border border-line bg-champagne">
              <span aria-hidden className="stripes block h-2 [--stripe:5px]" />
              <div className="p-8 sm:p-10">
                <p id="the-store" className="eyebrow">The store</p>
                <address className="mt-7 not-italic">
                  {business.addressLines.map((l, i) => (
                    <span key={l} className={i === 0 ? "display block text-[clamp(1.6rem,2.2vw,2rem)] leading-tight" : "mt-1.5 block text-ink-soft"}>{l}</span>
                  ))}
                </address>
                <div className="mt-8 border-t border-line pt-6">
                  <p className="field-label">Opening hours</p>
                  <p className="mt-2 text-ink-soft">{business.hours}</p>
                </div>
                <Link href="/locations" className="link-lux mt-9">Directions and map <ArrowRight size={14} /></Link>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}
