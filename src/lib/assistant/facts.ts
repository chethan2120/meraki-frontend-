import { bulk, business, lasting } from "../data/site";
import type { ShippingSettings } from "../types";

/**
 * The chat assistant's fixed wording (brief: "Chat assistant"). The scripted replies and the
 * optional AI prompt both read from here, so the two can never disagree about a policy.
 * Nothing in this file may promise more than the brief does.
 */

const inr = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;

/** Same wording as shippingCopy() in src/lib/store.tsx; kept here so server code can use it too. */
export function shippingLines(s: ShippingSettings) {
  const free = !s.shipping_enabled || s.shipping_fee === 0;
  const codLimit = s.cod_limit ? inr(s.cod_limit) : null;
  return {
    flat: free ? "Shipping is free on every order." : `Shipping is a flat ${inr(s.shipping_fee)} per order.`,
    cod: !s.cod_enabled ? null : codLimit ? `Cash on delivery is available on orders up to ${codLimit}.` : "Cash on delivery is available on every order.",
    codYes: codLimit ? `Yes, on orders up to ${codLimit}.` : "Yes, on every order.",
  };
}

export function chatCopy(s: ShippingSettings) {
  const ship = shippingLines(s);
  return {
    title: business.name,
    subtitle: "Automatic replies. For a person, use WhatsApp.",
    subtitleAi: "Automatic replies, some written by AI. For a person, use WhatsApp.",
    placeholder: "Ask about a scent, delivery or returns",
    personLink: "Talk to a person on WhatsApp",
    greeting: "Hello. I can suggest a perfume, help with a gift, or answer questions about delivery, payment and returns. What would you like to do?",
    menuPrompt: "What would you like to do?",

    quizIntro: "Answer three questions and I'll suggest three perfumes.",
    quizResult: (scent: string) => `These three match ${scent.toLowerCase()} best:`,
    quizMinis: "To try them before buying a full bottle, the minis come in packs of 4, 6 and 12.",

    delivery: `We pack orders in 1–3 business days. Delivery anywhere in India then takes 5–7 business days. ${ship.flat} We email you a tracking number when the parcel ships.`,
    cod: ship.cod,
    codTyped: ship.cod ? `${ship.codYes} Choose cash on delivery at checkout.` : "Pay online: UPI, card or net banking at checkout.",
    payment: `You can pay by UPI, card or net banking through Razorpay.${ship.cod ? ` ${ship.cod}` : ""}`,

    returns: `You can return unopened products within 7 days of delivery. If something arrives damaged or wrong, email ${business.email} with photos within 48 hours of delivery. We will send a replacement or refund you in full.`,
    refunds: "Once approved, refunds take 5–7 business days to a card, 3–5 business days to UPI or net banking.",
    cancel: `You can cancel within 24 hours of ordering, as long as the order has not shipped. Message us on WhatsApp or email ${business.email} with your order number.`,
    track: "Sign in to see your orders and their status. We also email a tracking number when your parcel ships.",

    gifts: "Every perfume comes in 100 ml and 50 ml, and the minis make a good gift too: packs of 4, 6 or 12 bottles of 10 ml, filled with the perfumes you choose.",
    bulk: "For companies we take bulk orders of perfume and minis: gifts for clients and teams, events and festive gifting. Tell us how many you need, which perfumes and by when, and we will reply with prices and a delivery date.",
    giftPicks: (who: "her" | "him") => `Our signature perfumes for ${who}:`,
    giftMinis: "To give a choice of scents, a minis pack holds 4, 6 or 12 bottles of the perfumes you pick.",
    hampers: "Gift hampers are not on our website at the moment. For a gift, the minis come in packs of 4, 6 or 12 with the perfumes you choose, and for companies we take bulk orders.",
    sizes: "Every perfume comes in 100 ml and 50 ml: choose the size on its page. Minis are 10 ml bottles in packs of 4, 6 or 12, and you choose the perfumes in each pack.",

    person: `Our team can help on WhatsApp, or call ${business.phone}.`,
    store: `Our store is at ${business.address}.`,
    hours: `The store is open ${business.hours}.`,
    longevity: `Our perfumes are eau de parfum, made with fine perfume oils, and last up to ${lasting.hours} hours on skin. Spray on moisturised pulse points (wrists, neck, behind the ears) and don't rub them together.`,
    budget: (n: number) => `At ₹${n.toLocaleString("en-IN")} or less:`,
    closest: (n: number) => (n === 1 ? "Here is the closest match:" : "These are the closest matches:"),
    unknown: "I don't have an answer for that. Our team can help on WhatsApp.",
    hello: "Hello. What would you like to do?",
    thanks: "You're welcome. Is there anything else?",
  };
}

export type ChatCopy = ReturnType<typeof chatCopy>;

/** Prefilled WhatsApp messages. The customer can edit them before sending. */
export const waText = {
  general: "Hello Meraki Blends, I have a question.",
  about: (name: string) => `Hello Meraki Blends, I have a question about ${name}.`,
  cancel: "Hello Meraki Blends, I would like to cancel an order. My order number is ",
  bulk: bulk.waText,
};
