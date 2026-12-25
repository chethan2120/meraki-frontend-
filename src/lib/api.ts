/**
 * The storefront's single doorway to data.
 *
 * Today every function returns the sample data from the brief, or simulates the
 * backend in the browser. When Supabase is connected, replace each body with the
 * matching query or server function; the signatures and field names stay the same.
 */
import { products } from "./data/products";
import { isLiveProduct, linksToLiveType } from "./catalog";
import { categoryTiles, coupons, heroSlides, homepageMedia, pageHeroes, shippingSettings } from "./data/site";
import type { Coupon, Enquiry, Order, PageHeroSlide, PageKey, Product, Profile, ShippingSettings } from "./types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * False while the browser-side actions below only simulate the backend: an order is neither
 * charged nor sent to the store, a contact message is not delivered and no email goes out. The
 * checkout, the contact form and the account pages then say so in a "Preview" note
 * (components/ui/PreviewNote). Set it to true once createOrder, submitEnquiry and the sign-in
 * functions call Supabase and Razorpay.
 */
export const BACKEND_LIVE = false;

/* ---------- catalogue (server-readable) ---------- */

/** Products of the lines on sale on the website (LIVE_TYPES in catalog.ts): soaps and candles are off the site. */
const onSale = products.filter(isLiveProduct);

/** TODO(supabase): select * from products where is_live order by created_at (then keep the lines in LIVE_TYPES) */
export async function getProducts(): Promise<Product[]> {
  return onSale;
}

export async function getProduct(slug: string): Promise<Product | null> {
  return onSale.find((p) => p.slug === slug) ?? null;
}

/** True for a product of a line that is off the website (a soap or a candle): its old page sends visitors to the shop. */
export async function isRetiredProduct(slug: string): Promise<boolean> {
  return products.some((p) => p.slug === slug && !isLiveProduct(p));
}

/** TODO(supabase): select id, sort_order, image_url, image_url_tablet, image_url_mobile, is_active from homepage_hero_slides where is_active order by sort_order. */
export async function getHeroSlides() {
  return heroSlides.filter((s) => s.is_active).sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * TODO(supabase): select * from homepage_category_tiles order by sort_order.
 * The live table calls the kind `catalog_kind`: "custom" (a shop filter link) → shop_filter,
 * "featured" or a hand-picked list → product_list, "anchor" → anchor.
 */
export async function getCategoryTiles(includeInactive = false) {
  return categoryTiles
    .filter((t) => (includeInactive || t.is_active) && linksToLiveType(t.href))
    .sort((a, b) => a.sort_order - b.sort_order);
}

/** TODO(supabase): select slot_key, media_type, media_url from homepage_media_slots, keyed by slot_key. */
export async function getHomepageMedia() {
  return homepageMedia;
}

/** TODO(supabase): select * from page_hero_slides where page_key = $1 and is_active order by sort_order (fall back to page_key "default"). */
export function getPageHero(page: PageKey): PageHeroSlide[] {
  return pageHeroes[page]?.length ? pageHeroes[page] : pageHeroes.default;
}

/** TODO(supabase): read the shipping settings row. */
export function getShippingSettings(): ShippingSettings {
  return shippingSettings;
}

/* ---------- browser-side actions (simulated) ---------- */

const store = {
  get<T>(k: string, d: T): T {
    if (typeof window === "undefined") return d;
    try {
      const v = localStorage.getItem(`meraki:${k}`);
      return v ? (JSON.parse(v) as T) : d;
    } catch {
      return d;
    }
  },
  set(k: string, v: unknown) {
    localStorage.setItem(`meraki:${k}`, JSON.stringify(v));
  },
};
export { store as localStore };

/** TODO(supabase): insert into enquiries (source, subject, product, name, email, phone, message). */
export async function submitEnquiry(e: Enquiry): Promise<void> {
  await wait(900);
  const all = store.get<Enquiry[]>("enquiries", []);
  store.set("enquiries", [...all, { ...e, created_at: new Date().toISOString() }]);
}

/** TODO(supabase): look up an active coupon by code. */
export async function validateCoupon(code: string): Promise<Coupon | null> {
  await wait(500);
  return coupons.find((c) => c.is_active && c.code.toLowerCase() === code.trim().toLowerCase()) ?? null;
}

export interface Account {
  email: string;
  profile: Profile;
}

/** TODO(supabase): auth.signInWithPassword */
export async function signIn(email: string, password: string): Promise<Account> {
  await wait(700);
  const users = store.get<Record<string, { password: string; profile: Profile }>>("users", {});
  const u = users[email.toLowerCase()];
  if (!u || u.password !== password) throw new Error("Email or password is incorrect.");
  return { email: email.toLowerCase(), profile: u.profile };
}

/** TODO(supabase): auth.signUp (sends the email code). */
export async function requestSignUpCode(email: string): Promise<void> {
  await wait(800);
  void email;
}

/** TODO(supabase): auth.verifyOtp, then insert the profile. */
export async function verifySignUp(email: string, password: string, code: string, profile: Profile): Promise<Account> {
  await wait(800);
  if (!/^\d{6}(\d{2})?$/.test(code)) throw new Error("Enter the 6 or 8 digit code from your email.");
  const users = store.get<Record<string, { password: string; profile: Profile }>>("users", {});
  users[email.toLowerCase()] = { password, profile };
  store.set("users", users);
  return { email: email.toLowerCase(), profile };
}

/** TODO(supabase): auth.resetPasswordForEmail / verifyOtp / updateUser */
export async function requestResetCode(email: string) {
  await wait(800);
  void email;
}
export async function verifyResetCode(code: string) {
  await wait(600);
  if (!/^\d{6}(\d{2})?$/.test(code)) throw new Error("Enter the 6 or 8 digit code from your email.");
}
export async function updatePassword(email: string, password: string) {
  await wait(700);
  const users = store.get<Record<string, { password: string; profile: Profile }>>("users", {});
  if (users[email.toLowerCase()]) {
    users[email.toLowerCase()].password = password;
    store.set("users", users);
  }
}

export function saveProfile(email: string, profile: Profile) {
  const users = store.get<Record<string, { password: string; profile: Profile }>>("users", {});
  if (users[email]) {
    users[email].profile = profile;
    store.set("users", users);
  }
}

/**
 * TODO(supabase): call the create-checkout-order function, open Razorpay with its
 * order id, then call verify-payment. Simulated here: the order is recorded as paid.
 */
export async function createOrder(email: string, o: Omit<Order, "id" | "order_number" | "created_at" | "status" | "tracking">): Promise<Order> {
  await wait(1400);
  const now = new Date();
  const order: Order = {
    ...o,
    id: crypto.randomUUID(),
    order_number: `MB${now.getFullYear().toString().slice(2)}${String(Math.floor(Math.random() * 90000) + 10000)}`,
    created_at: now.toISOString(),
    status: o.payment_method === "cod" ? "cod_pending" : "paid",
    tracking: [{ at: now.toISOString(), label: o.payment_method === "cod" ? "Order placed (cash on delivery)" : "Payment received" }],
  };
  const all = store.get<Record<string, Order[]>>("orders", {});
  all[email] = [order, ...(all[email] ?? [])];
  store.set("orders", all);
  return order;
}

export function getOrders(email: string): Order[] {
  return store.get<Record<string, Order[]>>("orders", {})[email] ?? [];
}
