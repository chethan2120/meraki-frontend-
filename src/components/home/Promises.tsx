"use client";

import Link from "next/link";
import { shippingCopy, useStore } from "@/lib/store";
import { Stagger, StaggerItem } from "../motion/Reveal";
import { ArrowRight, CashIcon, ReturnIcon, ShieldIcon, TruckIcon } from "../ui/Icons";

/**
 * Delivery, payment and returns: the brief's four points, each led by its figure set large, so the
 * terms read at a glance. Everything follows the live shipping settings (a free-shipping or a
 * no-cash-on-delivery setting changes the words), and nothing here goes beyond the brief.
 */
export function Promises({ index = "09" }: { index?: string }) {
  const { shipping } = useStore();
  const c = shippingCopy(shipping);
  const items = [
    { icon: <TruckIcon size={20} />, title: "Delivery across India", lead: "Arrives in", figure: "5–7", unit: "business days", text: `${c.flat} Arrives in 5–7 business days.` },
    c.cod
      ? { icon: <CashIcon size={20} />, title: "Cash on delivery", lead: c.codLimit ? "On orders up to" : "On", figure: c.codLimit ?? "every order", unit: null, text: c.cod }
      : { icon: <CashIcon size={20} />, title: "Pay online", lead: "At checkout", figure: "UPI", unit: "card or net banking", text: "UPI, card or net banking at checkout." },
    { icon: <ShieldIcon size={20} />, title: "Secure payment", lead: "Processed by", figure: "Razorpay", unit: null, text: "UPI, card and net banking through Razorpay." },
    { icon: <ReturnIcon size={20} />, title: "Returns", lead: "Unopened, within", figure: "7", unit: "days", text: "Unopened products can be returned within 7 days of delivery." },
  ];

  return (
    <section className="container-lux pb-20 pt-6 md:pb-28">
      <div className="flex flex-col gap-4 border-t border-ink/80 pt-8 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="flex items-center gap-4">
          <span className="numeral text-[1.05rem] leading-none">{index}</span>
          <span aria-hidden className="h-px w-10 bg-gold/60" />
          <span className="eyebrow">Delivery, payment and returns</span>
        </h2>
        <Link href="/refund-policy" className="link-lux self-start sm:self-auto">Shipping and returns <ArrowRight size={14} /></Link>
      </div>
      <Stagger className="mt-8 grid gap-px border-y border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it) => (
          <StaggerItem key={it.title} className="flex flex-col bg-paper py-9 sm:px-8 md:py-11 lg:first:pl-0">
            <h3 className="flex items-center gap-3 text-gold-deep">
              {it.icon}
              <span className="text-[0.64rem] font-semibold uppercase tracking-[0.26em]">{it.title}</span>
            </h3>
            <p className="mt-7 text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-faint">{it.lead}</p>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2.5 font-display leading-none text-ink">
              <span className="text-[clamp(2.4rem,3.4vw,3.2rem)] tracking-[-0.01em]">{it.figure}</span>
              {it.unit && <span className="font-sans text-[0.8rem] tracking-normal text-muted">{it.unit}</span>}
            </p>
            <p className="mt-5 max-w-[17rem] text-[0.9rem] leading-relaxed text-muted">{it.text}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
