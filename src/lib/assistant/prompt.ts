import type { Product, ShippingSettings } from "../types";
import { displayName, formatPrice, isLiveType, optionLabel, parseShort, productType, sizeLabel } from "../catalog";
import { business } from "../data/site";
import { chatCopy } from "./facts";
import { forWhom, kindOf, notesOf, productsNamed } from "./catalogue";

/**
 * The optional AI model's instructions, built only from the catalogue and the shop's written
 * policies (the same sentences the scripted replies use). Server code only: see
 * src/app/api/assistant/route.ts. The text is deterministic for the same data, so the API's
 * prompt cache can reuse it from one question to the next.
 */

function productLine(p: Product): string {
  const bits: string[] = [displayName(p)];
  const t = productType(p);
  bits.push(kindOf(p));
  if (p.size_options.length > 1) {
    bits.push(`sizes: ${p.size_options.map((o) => `${optionLabel(o, p.size_unit)} ${formatPrice(o.price_aed)}`).join(", ")}`);
  } else {
    const size = sizeLabel(p);
    bits.push(`${size ? `${size} ` : ""}${formatPrice(p.price_aed)}`);
  }
  if (t === "perfume") {
    const n = notesOf(p);
    bits.push(n ? `top: ${n.top.join(", ")}; heart: ${n.heart.join(", ")}; base: ${n.base.join(", ")}` : "notes: not listed");
    const info = parseShort(p);
    if (info?.vibe.length) bits.push(`mood: ${info.vibe.join(", ")}`);
    if (info?.bestFor.length) bits.push(`best for: ${info.bestFor.join(", ")}`);
  } else if (t === "soaps") {
    const made = [...p.notes_top, ...p.notes_heart, ...p.notes_base];
    if (made.length) bits.push(`made with: ${made.join(", ")}`);
    if (p.short_description) bits.push(p.short_description.toLowerCase());
  } else if (t === "candles") {
    const notes = [...p.notes_top, ...p.notes_heart, ...p.notes_base];
    if (notes.length) bits.push(`scent: ${notes.join(", ")}`);
    if (p.concentration) bits.push(`burn time: ${p.concentration}`);
  }
  bits.push(`page: /product/${p.slug}`);
  return `- ${bits.join(" | ")}`;
}

export function buildSystemPrompt(products: Product[], shipping: ShippingSettings): string {
  const c = chatCopy(shipping);
  const group = (t: ReturnType<typeof productType>) => products.filter((p) => productType(p) === t).map(productLine).join("\n");
  const perfumes = products.filter((p) => productType(p) === "perfume");
  const forHer = perfumes.filter((p) => forWhom(p) === "for her").map((p) => p.name).join(", ");
  const forHim = perfumes.filter((p) => forWhom(p) === "for him").map((p) => p.name).join(", ");
  const signature = perfumes.filter((p) => p.featured_signature).map((p) => p.name).join(", ");
  // soaps and candles are off the website for now (LIVE_TYPES in catalog.ts)
  const homeGoods = isLiveType("soaps") || isLiveType("candles");
  const makes = homeGoods
    ? "eau de parfum, 10 ml perfume minis, handmade soap and scented candles"
    : "eau de parfum and 10 ml perfume minis";
  const section = (title: string, t: ReturnType<typeof productType>) => {
    const lines = group(t);
    return lines ? `\n${title}:\n${lines}` : "";
  };

  return `You answer customers in the chat window of the Meraki Blends online store. Meraki Blends makes ${makes} at its store in Nagpur, India, and delivers across India.${homeGoods ? "" : " Soaps and candles are not sold on this website at the moment."} The chat's scripted replies already cover the menu; you are asked only the typed questions the script could not answer.

How to answer:
- Use only the facts below: the store policies and the catalogue. If the answer is not here, say you don't know and suggest WhatsApp (${business.phone}) or a call.
- Never invent or guess prices, sizes, discounts, offers, coupon codes, stock, delivery dates or order status. Quote prices exactly as listed, in rupees.
- You cannot see orders or accounts. For order status, tracking, cancellations or changes to an order, send the customer to My orders on this website (they need to sign in) or to WhatsApp.
- Do not mention reviews, ratings, customer numbers, awards, certifications or "bestsellers". "Signature perfumes" is the shop's own name for its featured perfumes.
- Recommend only products from the catalogue, by their exact name, and say why using their listed family, notes, mood or "best for".
- Do not make health or medical claims. For skin worries, suggest a patch test and the product's listed skin type.
- Only help with shopping at Meraki Blends. Politely decline anything else.
- You are an automatic assistant, not a person. Say so if asked.
- Reply in the customer's language. Keep it short: two to four sentences of plain text, with no markdown, headings or bullet symbols.

Store policies:
- Delivery: ${c.delivery}
- Cash on delivery: ${c.cod ?? "Not available. Customers pay online."}
- Payment: ${c.payment}
- Returns: ${c.returns}
- Refunds: ${c.refunds}
- Cancelling: ${c.cancel}
- Tracking: ${c.track}
- Buying: open the product's page, choose a size (for a minis pack, choose the perfumes that go in it) and press Buy now. Checkout has a field for a coupon code; never suggest or invent codes.
- Sizes: ${c.sizes}
- Gifts: ${c.gifts}
- Gift hampers: ${c.hampers}
- Bulk orders for companies: ${c.bulk} Bulk orders have no fixed price: never quote a bulk price, discount or minimum quantity. Enquiries go to WhatsApp or the Bulk orders page (/bulk-orders).
- Wear and longevity: ${c.longevity}
- Store: ${business.address}. Open ${business.hours}. Phone and WhatsApp ${business.phone}. Email ${business.email}.

Perfumes for her: ${forHer || "none listed"}. Perfumes for him: ${forHim || "none listed"}. Signature perfumes: ${signature || "none listed"}.

Catalogue (name | what it is | size and price | details | page on this website):${section("Perfumes, all eau de parfum", "perfume")}${section("Perfume minis", "minis")}${section("Handmade soaps", "soaps")}${section("Candles", "candles")}`;
}

/** Product slugs a reply names, so the chat can show their cards with catalogue prices. */
export function productsInReply(products: Product[], reply: string, max = 3): string[] {
  return productsNamed(products, reply).slice(0, max).map((p) => p.slug);
}
