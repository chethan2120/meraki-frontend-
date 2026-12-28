"use client";
/**
 * Meraki Blends: backend connector for the Next.js storefront.
 *
 * One file that links the storefront to the store's existing backend:
 *   - Supabase: accounts, customer profiles, orders, courier tracking, coupons, shipping settings, enquiries
 *   - Razorpay: online payment (UPI, cards, net banking)
 *   - Cash on delivery
 *   - Shiprocket: courier booking and delivery updates happen on the server after an order is paid or
 *     placed. Nothing in the browser talks to Shiprocket; the tracking it sends back shows in listOrders().
 *
 * It contains no markup or styles, so the storefront's design does not change.
 *
 * Every function here mirrors one in the storefront's sample-data module (same arguments, same result
 * shape), so each sample function can simply call the matching one below. See README.md.
 *
 * Safe by design:
 *   - The browser never says how much to charge. It says which product, which size, which coupon; the
 *     server prices the order from the database. A tampered page cannot pay less.
 *   - Only public values live here (Supabase URL, Supabase anon key, Razorpay Key ID). The Razorpay
 *     secret and the Shiprocket login stay in Supabase's server secrets.
 *   - An order counts as paid only after the server checks Razorpay's signature (or Razorpay's webhook).
 *
 * Needs: npm install @supabase/supabase-js
 * Env (Vercel → Settings → Environment Variables, and .env.local for local work):
 *   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_RAZORPAY_KEY_ID
 *   Optional: NEXT_PUBLIC_CHECKOUT_MERCHANT_NAME (default "Meraki Blends"), NEXT_PUBLIC_CHECKOUT_THEME_COLOR
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// ─── Settings ────────────────────────────────────────────────────────────────

// Written out in full so Next.js can put the values into the browser bundle.
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
const RAZORPAY_KEY_ID = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "").trim();
const MERCHANT_NAME = (process.env.NEXT_PUBLIC_CHECKOUT_MERCHANT_NAME ?? "").trim() || "Meraki Blends";
const THEME_COLOR = (process.env.NEXT_PUBLIC_CHECKOUT_THEME_COLOR ?? "").trim() || "#b8860b";

/** False until the three env values are set; the storefront can keep its sample data until then. */
export const isBackendConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
/** True when online payment can run. */
export const isOnlinePaymentConfigured = isBackendConfigured && Boolean(RAZORPAY_KEY_ID);

const inBrowser = typeof window !== "undefined";
let client: SupabaseClient | null = null;

/** The shared Supabase client (signed-in session kept in the browser's local storage). */
export function getSupabase(): SupabaseClient {
  if (!isBackendConfigured) {
    throw new BackendError("not_configured", "The store is not connected yet. Please try again later.");
  }
  client ??= createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: inBrowser, autoRefreshToken: inBrowser, detectSessionInUrl: inBrowser },
  });
  return client;
}

// ─── Errors ──────────────────────────────────────────────────────────────────

export type BackendErrorCode =
  | "not_configured"
  | "not_signed_in"
  | "profile_incomplete"
  | "product_not_found"
  | "size_not_found"
  | "cod_unavailable"
  | "checkout_dismissed"
  | "payment_failed"
  | "server";

/** Every error thrown here is a BackendError with a customer-friendly `message` and a `code`. */
export class BackendError extends Error {
  constructor(
    readonly code: BackendErrorCode,
    message: string,
    /** For `profile_incomplete`: the missing fields, as labels such as "PIN code". */
    readonly missing: string[] = [],
  ) {
    super(message);
    this.name = "BackendError";
  }
  /** The customer closed the Razorpay window without paying: show "Checkout closed", not "Payment failed". */
  get dismissed(): boolean {
    return this.code === "checkout_dismissed";
  }
}

function fail(code: BackendErrorCode, message: string, missing: string[] = []): never {
  throw new BackendError(code, message, missing);
}

// ─── Types (same field names as the storefront's sample data) ───────────────

export type Profile = {
  full_name: string;
  mobile: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  avatar_url?: string;
};

export type Account = { email: string; profile: Profile };

export type Coupon = { code: string; percent_off: number; is_active: boolean };

export type ShippingSettings = {
  shipping_enabled: boolean;
  /** Rupees per order. */
  shipping_fee: number;
  cod_enabled: boolean;
  /** Highest order total (product + shipping) allowed for cash on delivery; null = no limit. */
  cod_limit: number | null;
  /** When true the store confirms each COD order (usually by phone) before it ships. */
  cod_requires_confirmation: boolean;
};

export type PaymentMethod = "razorpay" | "cod";

/** What the checkout sends: the same object the sample placeOrder receives. Amounts are for display only. */
export type OrderInput = {
  /** The product's slug (or its database id). */
  product_id?: string;
  product_slug?: string;
  product_name?: string;
  product_image?: string | null;
  /** The size as shown, e.g. "50 ml", "100 g", "Medium", "3 flowers". */
  size_label?: string | null;
  /** Scents picked for a minis pack. */
  pack_scents?: string[] | null;
  price?: number;
  discount?: number;
  shipping?: number;
  total?: number;
  payment_method: PaymentMethod;
  /** Optional: the applied coupon. When left out, the coupon last accepted by validateCoupon() is used. */
  coupon_code?: string | null;
};

export type TrackingEvent = { at: string; label: string; location?: string | null };

export type OrderStatus =
  | "paid"
  | "confirming"
  | "cod_pending"
  | "processing"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned";

export type Order = {
  id: string;
  order_number: string;
  created_at: string;
  /** "paid" / "cod_pending" until the parcel moves, then the courier stage. "confirming": paid, not yet verified. */
  status: OrderStatus;
  /** Ready-to-show wording for `status`. */
  status_label: string;
  /** Oldest first. */
  tracking: TrackingEvent[];
  product_id: string | null;
  product_slug: string;
  product_name: string;
  product_image: string | null;
  size_label: string;
  pack_scents: string[];
  /** Rupees, as charged. */
  price: number;
  discount: number;
  shipping: number;
  total: number;
  payment_method: PaymentMethod;
  courier_name: string | null;
  awb_code: string | null;
  tracking_url: string | null;
  expected_delivery: string | null;
};

export type EnquiryInput = {
  /** "contact", "product", "popup", "bulk" ... shown in Admin → Enquiries. */
  source?: string;
  subject?: string | null;
  product_id?: string | null;
  product_slug?: string | null;
  product_name?: string | null;
  name?: string;
  customer_name?: string;
  email?: string;
  customer_email?: string;
  phone?: string | null;
  customer_phone?: string | null;
  message?: string | null;
  delivery_address?: string | null;
};

// ─── Small helpers ───────────────────────────────────────────────────────────

const round2 = (n: number) => Math.round(n * 100) / 100;
const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const digits = (v: string | null | undefined) => (v ?? "").replace(/\D/g, "");

function friendly(e: unknown, fallback: string): string {
  const msg = e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String(e.message) : "";
  if (/invalid login credentials/i.test(msg)) return "Email or password is incorrect.";
  if (/token has expired|otp.*(expired|invalid)|invalid.*otp/i.test(msg)) return "That code is wrong or has expired. Request a new one.";
  if (/email not confirmed/i.test(msg)) return "Please verify your email first.";
  if (/rate limit|too many/i.test(msg)) return "Too many attempts. Please wait a minute and try again.";
  if (/failed to fetch|network/i.test(msg)) return "Could not reach the store. Check your connection and try again.";
  return msg || fallback;
}

async function currentUser() {
  const { data } = await getSupabase().auth.getUser();
  return data.user ?? null;
}

// ─── Shipping settings (Admin → Shipping) ────────────────────────────────────

const SETTING_KEYS = ["shipping_enabled", "shipping_fee_rupees", "cod_enabled", "cod_max_order_rupees", "cod_requires_confirmation"];

function flag(raw: string | null | undefined, fallback: boolean) {
  const v = (raw ?? "").trim().toLowerCase();
  if (["true", "1", "on", "yes"].includes(v)) return true;
  if (["false", "0", "off", "no"].includes(v)) return false;
  return fallback;
}

/** Same parsing as the server (supabase/functions/_shared/checkoutPricing.ts), so the totals agree. */
function parseSettings(map: Record<string, string | null | undefined>): ShippingSettings {
  const enabled = flag(map.shipping_enabled, true);
  const feeRaw = map.shipping_fee_rupees;
  const feeNum = feeRaw == null || feeRaw === "" ? 80 : Number(feeRaw);
  const fee = Number.isFinite(feeNum) && feeNum >= 0 ? round2(feeNum) : 80;
  const maxRaw = (map.cod_max_order_rupees ?? "").trim();
  const max = Number(maxRaw);
  return {
    shipping_enabled: enabled,
    shipping_fee: enabled ? fee : 0,
    cod_enabled: flag(map.cod_enabled, false),
    cod_limit: maxRaw !== "" && Number.isFinite(max) && max > 0 ? round2(max) : null,
    cod_requires_confirmation: flag(map.cod_requires_confirmation, false),
  };
}

/** Shipping fee and cash-on-delivery rules, live from Admin → Shipping. */
export async function getShippingSettings(): Promise<ShippingSettings> {
  const { data, error } = await getSupabase().from("site_settings").select("key, value").in("key", SETTING_KEYS);
  if (error) throw new BackendError("server", friendly(error, "Could not load delivery settings."));
  return parseSettings(Object.fromEntries((data ?? []).map((r: { key: string; value: string | null }) => [r.key, r.value])));
}

// ─── Coupons ─────────────────────────────────────────────────────────────────

let lastCoupon: Coupon | null = null;

/** Checks a coupon code. Returns the coupon, or null when it is wrong or switched off. */
export async function validateCoupon(code: string): Promise<Coupon | null> {
  const clean = code.trim().toUpperCase();
  if (!clean) return null;
  const { data, error } = await getSupabase().rpc("validate_coupon", { p_code: clean });
  if (error || typeof data !== "number" || !(data > 0)) {
    if (lastCoupon?.code === clean) lastCoupon = null;
    return null;
  }
  lastCoupon = { code: clean, percent_off: data, is_active: true };
  return lastCoupon;
}

// ─── Accounts ────────────────────────────────────────────────────────────────

type ProfileRow = {
  full_name: string | null;
  phone: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  country: string | null;
  avatar_url: string | null;
};

const toProfile = (row: Partial<ProfileRow> | null | undefined, fallbackName = ""): Profile => ({
  full_name: row?.full_name ?? fallbackName,
  mobile: row?.phone ?? "",
  address_line1: row?.address_line1 ?? "",
  address_line2: row?.address_line2 ?? "",
  city: row?.city ?? "",
  state: row?.state ?? "",
  pincode: row?.pincode ?? "",
  country: row?.country || "India",
  avatar_url: row?.avatar_url ?? "",
});

/** The signed-in customer's profile and default address (empty fields when they have not saved one). */
export async function getProfile(): Promise<Profile | null> {
  const user = await currentUser();
  if (!user) return null;
  const { data, error } = await getSupabase().from("customer_profiles").select("*").eq("user_id", user.id).maybeSingle();
  if (error) throw new BackendError("server", friendly(error, "Could not load your profile."));
  const meta = (user.user_metadata ?? {}) as { full_name?: string; phone?: string };
  const profile = toProfile(data as ProfileRow | null, meta.full_name ?? "");
  if (!profile.mobile && meta.phone) profile.mobile = meta.phone;
  return profile;
}

/** Saves the profile and default address. The first argument (email) is ignored: the signed-in account is used. */
export async function saveProfile(_email: string | null, profile: Partial<Profile>): Promise<void> {
  const user = await currentUser();
  if (!user) fail("not_signed_in", "Please sign in again.");
  const row: Record<string, unknown> = {
    user_id: user.id,
    full_name: (profile.full_name ?? "").trim(),
    phone: digits(profile.mobile),
    address_line1: (profile.address_line1 ?? "").trim(),
    address_line2: (profile.address_line2 ?? "").trim(),
    city: (profile.city ?? "").trim(),
    state: (profile.state ?? "").trim(),
    pincode: digits(profile.pincode),
    country: (profile.country ?? "").trim() || "India",
  };
  if (profile.avatar_url !== undefined) row.avatar_url = profile.avatar_url.trim();
  const { error } = await getSupabase().from("customer_profiles").upsert(row, { onConflict: "user_id" });
  if (error) throw new BackendError("server", friendly(error, "Could not save your profile."));
}

/** Uploads a profile photo (JPG, PNG or WebP, up to 2 MB) and returns its address. Save it with saveProfile. */
export async function uploadAvatar(file: File): Promise<string> {
  const user = await currentUser();
  if (!user) fail("not_signed_in", "Please sign in again.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) fail("server", "Please use a JPG, PNG or WebP image.");
  if (file.size > 2 * 1024 * 1024) fail("server", "Image must be 2 MB or smaller.");
  const sb = getSupabase();
  const path = `${user.id}/avatar`;
  const { error } = await sb.storage.from("avatars").upload(path, file, { upsert: true, contentType: file.type, cacheControl: "3600" });
  if (error) throw new BackendError("server", friendly(error, "Could not upload the photo."));
  return `${sb.storage.from("avatars").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
}

/** Removes the profile photo. */
export async function removeAvatar(): Promise<void> {
  const user = await currentUser();
  if (!user) return;
  await getSupabase().storage.from("avatars").remove([`${user.id}/avatar`]);
}

/** The signed-in account, or null. */
export async function getCurrentAccount(): Promise<Account | null> {
  if (!isBackendConfigured) return null;
  const user = await currentUser();
  if (!user?.email) return null;
  return { email: user.email, profile: (await getProfile()) ?? toProfile(null) };
}

/** Calls back whenever the customer signs in or out (also in another tab). Returns an unsubscribe function. */
export function onAccountChange(callback: (account: Account | null) => void): () => void {
  if (!isBackendConfigured) return () => {};
  const { data } = getSupabase().auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
      void getCurrentAccount().then(callback, () => callback(null));
    }
  });
  return () => data.subscription.unsubscribe();
}

/** Sign in with email and password. */
export async function signIn(email: string, password: string): Promise<Account> {
  const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new BackendError("server", friendly(error, "Could not sign in."));
  const account = await getCurrentAccount();
  if (!account) fail("server", "Could not sign in. Please try again.");
  return account;
}

export async function signOut(): Promise<void> {
  await getSupabase().auth.signOut();
}

/** Create account, step 1: emails a 6 or 8 digit code. Pass the profile so the name and mobile are kept. */
export async function sendSignUpCode(email: string, profile?: Partial<Profile>): Promise<void> {
  const { error } = await getSupabase().auth.signInWithOtp({
    email: email.trim(),
    options: { shouldCreateUser: true, data: { full_name: profile?.full_name?.trim() ?? "", phone: digits(profile?.mobile) } },
  });
  if (error) throw new BackendError("server", friendly(error, "Could not send the code."));
}

/** Create account, step 2: checks the code, sets the password and saves the profile and address. */
export async function completeSignUp(email: string, password: string, code: string, profile: Partial<Profile>): Promise<Account> {
  const token = digits(code);
  if (token.length < 6 || token.length > 8) fail("server", "Enter the 6 or 8 digit code from your email.");
  if (password.length < 6) fail("server", "Password must be at least 6 characters.");
  const sb = getSupabase();
  const { error: vErr } = await sb.auth.verifyOtp({ email: email.trim(), token, type: "email" });
  if (vErr) throw new BackendError("server", friendly(vErr, "That code is wrong or has expired."));
  const { error: pErr } = await sb.auth.updateUser({
    password,
    data: { full_name: profile.full_name?.trim() ?? "", phone: digits(profile.mobile) },
  });
  if (pErr) throw new BackendError("server", friendly(pErr, "Could not set your password."));
  await saveProfile(email, profile);
  const account = await getCurrentAccount();
  if (!account) fail("server", "Your account is ready. Please sign in.");
  return account;
}

let resetEmail = "";

/** Forgot password, step 1: emails a code. Never says whether the email has an account. */
export async function sendPasswordResetCode(email: string): Promise<void> {
  resetEmail = email.trim();
  const { error } = await getSupabase().auth.signInWithOtp({ email: resetEmail, options: { shouldCreateUser: false } });
  if (error && /rate limit|too many/i.test(error.message)) throw new BackendError("server", friendly(error, ""));
  // Any other error (for example no such account) is not shown, so nobody can test which emails exist.
}

/** Forgot password, step 2: checks the code. The email is optional when step 1 ran on this page. */
export async function verifyPasswordResetCode(code: string, email?: string): Promise<void> {
  const token = digits(code);
  if (token.length < 6 || token.length > 8) fail("server", "Enter the 6 or 8 digit code from your email.");
  const address = (email ?? resetEmail).trim();
  if (!address) fail("server", "Enter your email again.");
  const { error } = await getSupabase().auth.verifyOtp({ email: address, token, type: "email" });
  if (error) throw new BackendError("server", friendly(error, "That code is wrong or has expired."));
}

/** Forgot password, step 3: sets the new password, then signs out so the customer signs in with it. */
export async function setNewPassword(_email: string | null, newPassword: string): Promise<void> {
  if (newPassword.length < 6) fail("server", "Password must be at least 6 characters.");
  const sb = getSupabase();
  const { error } = await sb.auth.updateUser({ password: newPassword });
  if (error) throw new BackendError("server", friendly(error, "Could not update the password. Request a new code."));
  await sb.auth.signOut();
}

// ─── Products: which database product and size an order is for ─────────────

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  pack_label: string | null;
  price_aed: number | string;
  size_ml: number | string | null;
  size_unit: string | null;
  size_tier: string | null;
  flower_count: number | string | null;
  size_options: unknown;
};

type SizeOption = { ml: number | null; price: number; size_tier: string | null; flower_count: number | null };

const PRODUCT_COLUMNS = "id, slug, name, pack_label, price_aed, size_ml, size_unit, size_tier, flower_count, size_options";

function positiveInt(v: unknown): number | null {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function tierOf(v: unknown): string | null {
  const t = typeof v === "string" ? v.trim().toLowerCase() : "";
  return t === "small" || t === "medium" || t === "large" ? t : null;
}

/** The size list exactly as the server builds it (index 0 = the product's own size and price). */
function sizeOptions(p: ProductRow): SizeOption[] {
  const baseMl = positiveInt(p.size_ml);
  const basePrice = Number(p.price_aed);
  const list: SizeOption[] = [{ ml: baseMl, price: Number.isFinite(basePrice) && basePrice >= 0 ? basePrice : 0, size_tier: null, flower_count: null }];
  const seen = new Set([`${baseMl ?? ""}||`]);
  for (const raw of Array.isArray(p.size_options) ? p.size_options : []) {
    const r = (raw ?? {}) as Record<string, unknown>;
    const ml = positiveInt(r.ml);
    const tier = tierOf(r.size_tier);
    const flowers = positiveInt(r.flower_count);
    const price = Number(r.price_aed);
    if (!Number.isFinite(price) || price <= 0 || (ml === null && tier === null && flowers === null)) continue;
    const key = `${ml ?? ""}|${tier ?? ""}|${flowers ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push({ ml, price, size_tier: tier, flower_count: flowers });
  }
  return list;
}

async function findProduct(input: OrderInput): Promise<ProductRow> {
  const sb = getSupabase();
  const keys = [input.product_slug, input.product_id].map((k) => (k ?? "").trim()).filter(Boolean);
  for (const key of keys) {
    const q = sb.from("products").select(PRODUCT_COLUMNS);
    const { data } = await (isUuid(key) ? q.eq("id", key) : q.eq("slug", key)).maybeSingle();
    if (data) return data as ProductRow;
  }
  // Last resort: the product's name without its pack label, e.g. "SCARLET" from "SCARLET (Pack of 6)".
  const name = (input.product_name ?? "").replace(/\s*\(.*\)\s*$/, "").trim();
  if (name) {
    const { data } = await sb.from("products").select(PRODUCT_COLUMNS).ilike("name", name).limit(2);
    if (data?.length === 1) return data[0] as ProductRow;
  }
  return fail("product_not_found", "This product is no longer available.");
}

/** Matches the size the customer chose ("50 ml", "Medium", "3 flowers") to the server's size list. */
function findVariantIndex(p: ProductRow, input: OrderInput): number {
  const options = sizeOptions(p);
  if (options.length === 1) return 0;
  const label = (input.size_label ?? "").toLowerCase();
  const want = {
    ml: positiveInt(label.match(/(\d+(?:\.\d+)?)\s*(?:ml|g\b|gm)/)?.[1]),
    tier: tierOf(label.match(/\b(small|medium|large)\b/)?.[1]),
    flowers: positiveInt(label.match(/(\d+)\s*flowers?/)?.[1]),
  };
  const fields = (o: SizeOption, i: number) => ({
    ml: o.ml ?? (i === 0 ? positiveInt(p.size_ml) : null),
    tier: o.size_tier ?? (i === 0 ? tierOf(p.size_tier) : null),
    flowers: o.flower_count ?? (i === 0 ? positiveInt(p.flower_count) : null),
  });
  if (want.ml || want.tier || want.flowers) {
    const hits = options
      .map((o, i) => ({ i, f: fields(o, i) }))
      .filter(({ f }) => (!want.ml || f.ml === want.ml) && (!want.tier || f.tier === want.tier) && (!want.flowers || f.flowers === want.flowers));
    if (hits.length === 1) return hits[0].i;
  }
  if (typeof input.price === "number") {
    const byPrice = options.map((o, i) => ({ o, i })).filter(({ o }) => o.price === input.price);
    if (byPrice.length === 1) return byPrice[0].i;
  }
  return fail("size_not_found", "That size is no longer available. Please choose it again.");
}

/** Same arithmetic as the server, so the amount we expect matches what it will charge. */
function quote(price: number, couponPercent: number | null, shipping: number) {
  const discount = couponPercent ? Math.round(price * couponPercent) / 100 : 0;
  const merchandise = round2(Math.max(0, price - discount));
  const total = round2(merchandise + Math.max(0, shipping));
  return { price, discount, shipping, total, amountPaise: Math.max(100, Math.round(total * 100)) };
}

// ─── Razorpay ────────────────────────────────────────────────────────────────

type RazorpaySuccess = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type RazorpayInstance = { open(): void; on(event: string, handler: (payload: unknown) => void): void };
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;

let razorpayScript: Promise<void> | null = null;

function loadRazorpay(): Promise<void> {
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) return Promise.resolve();
  razorpayScript ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      razorpayScript = null;
      reject(new BackendError("server", "Could not load the payment window. Check your connection and try again."));
    };
    document.body.appendChild(s);
  });
  return razorpayScript;
}

/** Opens Razorpay and waits. Resolves when paid; rejects when the window is closed without paying. */
async function payWithRazorpay(opts: {
  orderId: string;
  description: string;
  image: string | null;
  prefill: { name: string; email: string; contact: string };
}): Promise<RazorpaySuccess> {
  await loadRazorpay();
  const Razorpay = (window as unknown as { Razorpay?: RazorpayCtor }).Razorpay;
  if (!Razorpay) fail("server", "Could not load the payment window. Please try again.");
  const image = opts.image ? new URL(opts.image, window.location.origin).href : undefined;
  return new Promise<RazorpaySuccess>((resolve, reject) => {
    let lastFailure = "";
    const rzp = new Razorpay({
      key: RAZORPAY_KEY_ID,
      order_id: opts.orderId,
      name: MERCHANT_NAME,
      description: opts.description.slice(0, 250),
      ...(image?.startsWith("https://") ? { image } : {}),
      prefill: opts.prefill,
      theme: { color: THEME_COLOR },
      handler: (res: RazorpaySuccess) => resolve(res),
      modal: {
        ondismiss: () =>
          reject(
            lastFailure
              ? new BackendError("payment_failed", `Payment failed: ${lastFailure} Try again or contact support.`)
              : new BackendError("checkout_dismissed", "Checkout closed. You can open Buy now again anytime to pay."),
          ),
      },
    });
    // Razorpay lets the customer retry inside its window, so a failure only matters if they then close it.
    rzp.on("payment.failed", (payload) => {
      lastFailure = (payload as { error?: { description?: string } })?.error?.description ?? "the bank declined it.";
    });
    rzp.open();
  });
}

// ─── Checkout ────────────────────────────────────────────────────────────────

const PROFILE_FIELDS: [keyof Profile, string, (v: string) => boolean][] = [
  ["full_name", "Full name", (v) => v.trim().length > 0],
  ["mobile", "Mobile", (v) => digits(v).length >= 10],
  ["address_line1", "Address line 1", (v) => v.trim().length > 0],
  ["city", "City", (v) => v.trim().length > 0],
  ["state", "State", (v) => v.trim().length > 0],
  ["pincode", "PIN code", (v) => digits(v).length === 6],
];

/** Labels of the profile fields still needed before paying (empty list = ready). */
export function missingCheckoutFields(profile: Partial<Profile> | null | undefined): string[] {
  return PROFILE_FIELDS.filter(([key, , ok]) => !ok(String(profile?.[key] ?? ""))).map(([, label]) => label);
}

type CreateOrderResponse = {
  orderId?: string;
  orderNumber?: string;
  amountPaise?: number;
  cod?: boolean;
  quote?: { unitPriceRupees?: number; discountRupees?: number; shippingRupees?: number };
  error?: string;
  message?: string;
};

async function createOrder(body: Record<string, unknown>, token: string): Promise<{ status: number; data: CreateOrderResponse }> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/checkout-create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, apikey: SUPABASE_ANON_KEY },
    body: JSON.stringify(body),
  }).catch(() => fail("server", "Could not reach the store. Check your connection and try again."));
  const data = (await res.json().catch(() => ({}))) as CreateOrderResponse;
  return { status: res.status, data };
}

async function verifyPayment(p: RazorpaySuccess): Promise<string | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/checkout-verify-payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_ANON_KEY}`, apikey: SUPABASE_ANON_KEY },
      body: JSON.stringify(p),
    });
    const data = (await res.json().catch(() => ({}))) as { orderId?: string };
    return res.ok && data.orderId ? data.orderId : null;
  } catch {
    return null;
  }
}

/**
 * Places the order: the same call the checkout's sample placeOrder makes.
 *   - "razorpay": opens Razorpay, waits for payment, has the server verify it, returns the order.
 *   - "cod": places the order straight away.
 * The delivery address comes from the signed-in customer's profile, as in the checkout design.
 * The returned `total` is what was really charged; when it differs from the page's total the checkout
 * shows "Price updated". Shiprocket booking and the owner email follow on the server automatically.
 *
 * Throws BackendError: check `error.dismissed` to show "Checkout closed" instead of "Payment failed",
 * and `error.code === "profile_incomplete"` (with `error.missing`) to ask for the missing address fields.
 */
export async function placeOrder(_email: string | null, input: OrderInput): Promise<Order> {
  const sb = getSupabase();
  const { data: sess } = await sb.auth.getSession();
  const session = sess.session;
  if (!session?.user.email) fail("not_signed_in", "Please sign in again to place your order.");
  if (input.payment_method === "razorpay" && !RAZORPAY_KEY_ID) fail("not_configured", "Online payment is not set up yet. Please choose cash on delivery or contact us.");

  const profile = (await getProfile()) ?? toProfile(null);
  const missing = missingCheckoutFields(profile);
  if (missing.length) fail("profile_incomplete", `Add the following in My account → Profile before paying: ${missing.join(", ")}.`, missing);

  const [product, settings] = await Promise.all([findProduct(input), getShippingSettings()]);
  const variantIndex = findVariantIndex(product, input);
  const option = sizeOptions(product)[variantIndex];

  // The coupon: the one passed in, else the one the checkout just validated (only if a discount is shown).
  let couponCode = (input.coupon_code ?? "").trim().toUpperCase();
  let couponPercent: number | null = null;
  if (!couponCode && (input.discount ?? 0) > 0 && lastCoupon) couponCode = lastCoupon.code;
  if (couponCode) {
    const coupon = lastCoupon?.code === couponCode ? lastCoupon : await validateCoupon(couponCode);
    if (!coupon) fail("server", "That coupon code is invalid or has expired.");
    couponPercent = coupon.percent_off;
  }

  const expected = quote(Math.max(0, option.price), couponPercent, settings.shipping_fee);
  if (input.payment_method === "cod") {
    if (!settings.cod_enabled) fail("cod_unavailable", "Cash on delivery is not available right now.");
    if (settings.cod_limit !== null && expected.total > settings.cod_limit) {
      fail("cod_unavailable", `Cash on delivery is available on orders up to ₹${settings.cod_limit.toLocaleString("en-IN")}. Please pay online.`);
    }
  }

  const scents = (input.pack_scents ?? []).filter((s) => typeof s === "string" && s.trim());
  const body: Record<string, unknown> = {
    product_id: product.id,
    variant_index: variantIndex,
    coupon_code: couponCode || undefined,
    expected_amount_paise: expected.amountPaise,
    payment_method: input.payment_method === "cod" ? "cod" : "online",
    pack_scents: scents.length ? scents : undefined,
    ship: {
      name: profile.full_name,
      phone: digits(profile.mobile),
      email: session.user.email,
      line1: profile.address_line1,
      line2: profile.address_line2,
      city: profile.city,
      state: profile.state,
      pincode: digits(profile.pincode),
      country: profile.country || "India",
    },
  };

  let { status, data } = await createOrder(body, session.access_token);
  if (status === 409 && data.error === "price_changed" && typeof data.amountPaise === "number") {
    // The catalogue changed since the page loaded. Continue at the real price: Razorpay shows it before
    // the customer pays, and the checkout shows "Price updated" with the returned total.
    ({ status, data } = await createOrder({ ...body, expected_amount_paise: data.amountPaise }, session.access_token));
  }
  if (status === 401) fail("not_signed_in", "Please sign in again to place your order.");
  if (status < 200 || status >= 300) fail("server", data.message || data.error || "Could not place the order. Please try again.");

  const totalCharged = typeof data.amountPaise === "number" ? data.amountPaise / 100 : expected.total;
  const base = {
    product_id: product.id,
    product_slug: product.slug,
    product_name: input.product_name || product.name,
    product_image: input.product_image ?? null,
    size_label: input.size_label ?? "",
    pack_scents: scents,
    price: data.quote?.unitPriceRupees ?? expected.price,
    discount: data.quote?.discountRupees ?? expected.discount,
    shipping: data.quote?.shippingRupees ?? expected.shipping,
    total: totalCharged,
    courier_name: null,
    awb_code: null,
    tracking_url: null,
    expected_delivery: null,
  };
  const now = new Date().toISOString();

  if (input.payment_method === "cod") {
    if (!data.cod || !data.orderId) fail("server", "Could not place the order. Please try again.");
    return {
      ...base,
      id: data.orderId,
      order_number: data.orderNumber ?? "",
      created_at: now,
      status: "cod_pending",
      status_label: STATUS_LABELS.cod_pending,
      tracking: [{ at: now, label: "Order placed (cash on delivery)" }],
      payment_method: "cod",
    };
  }

  if (!data.orderId) fail("server", "Could not start payment. Please try again.");
  const paid = await payWithRazorpay({
    orderId: data.orderId,
    description: [base.product_name, base.size_label].filter(Boolean).join(" · "),
    image: base.product_image,
    prefill: { name: profile.full_name, email: session.user.email, contact: digits(profile.mobile) },
  });

  // The money has moved now. If the check below cannot finish (for example the network drops), Razorpay's
  // webhook still marks the order paid on the server, so the customer is told it is being confirmed.
  const orderRowId = await verifyPayment(paid);
  let orderNumber = "";
  if (orderRowId) {
    const { data: row } = await sb.from("customer_orders").select("order_number").eq("id", orderRowId).maybeSingle();
    orderNumber = (row as { order_number?: string | null } | null)?.order_number ?? "";
  }
  return {
    ...base,
    id: orderRowId ?? paid.razorpay_order_id,
    order_number: orderNumber,
    created_at: now,
    status: orderRowId ? "paid" : "confirming",
    status_label: orderRowId ? STATUS_LABELS.paid : STATUS_LABELS.confirming,
    tracking: [{ at: now, label: "Payment received" }],
    payment_method: "razorpay",
  };
}

// ─── Orders and delivery tracking (My account) ───────────────────────────────

const STATUS_LABELS: Record<OrderStatus, string> = {
  paid: "Payment received",
  confirming: "Payment received, confirming",
  cod_pending: "Order placed (cash on delivery)",
  processing: "Being prepared",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};

const ORDER_COLUMNS =
  "id, order_number, created_at, paid_at, product_id, product_slug, product_name, size_label, amount_paise, unit_price_paise, " +
  "discount_paise, shipping_paise, payment_method, payment_status, fulfilment_status, courier_name, awb_code, tracking_url, " +
  "expected_delivery, product:products(image_url)";

type OrderRow = {
  id: string;
  order_number: string | null;
  created_at: string;
  paid_at: string | null;
  product_id: string | null;
  product_slug: string;
  product_name: string;
  size_label: string | null;
  amount_paise: number;
  unit_price_paise: number | null;
  discount_paise: number | null;
  shipping_paise: number | null;
  payment_method: "prepaid" | "cod" | null;
  payment_status: string | null;
  fulfilment_status: string | null;
  courier_name: string | null;
  awb_code: string | null;
  tracking_url: string | null;
  expected_delivery: string | null;
  product: { image_url: string | null } | { image_url: string | null }[] | null;
};

type EventRow = { order_id: string; status_label: string; activity: string | null; location: string | null; occurred_at: string };

function toOrder(row: OrderRow, events: EventRow[]): Order {
  const isCod = row.payment_method === "cod";
  const stage = (row.fulfilment_status ?? "order_placed") as string;
  const status: OrderStatus = stage === "order_placed" ? (isCod ? "cod_pending" : "paid") : (stage as OrderStatus);
  const tracking: TrackingEvent[] = events
    .filter((e) => e.order_id === row.id)
    .sort((a, b) => a.occurred_at.localeCompare(b.occurred_at))
    .map((e) => ({ at: e.occurred_at, label: e.activity ? `${e.status_label}: ${e.activity}` : e.status_label, location: e.location }));
  if (!tracking.length) {
    tracking.push({ at: row.paid_at ?? row.created_at, label: isCod ? "Order placed (cash on delivery)" : "Payment received" });
  }
  const sizeLabel = row.size_label ?? "";
  const [size, scentPart] = sizeLabel.split(" · Scents: ");
  const product = Array.isArray(row.product) ? row.product[0] : row.product;
  return {
    id: row.id,
    order_number: row.order_number ?? "",
    created_at: row.created_at,
    status,
    status_label: STATUS_LABELS[status] ?? stage,
    tracking,
    product_id: row.product_id,
    product_slug: row.product_slug,
    product_name: row.product_name,
    product_image: product?.image_url ?? null,
    size_label: size,
    pack_scents: scentPart ? scentPart.split(", ") : [],
    price: (row.unit_price_paise ?? 0) / 100,
    discount: (row.discount_paise ?? 0) / 100,
    shipping: (row.shipping_paise ?? 0) / 100,
    total: row.amount_paise / 100,
    payment_method: isCod ? "cod" : "razorpay",
    courier_name: row.courier_name,
    awb_code: row.awb_code,
    tracking_url: row.tracking_url,
    expected_delivery: row.expected_delivery,
  };
}

/**
 * The signed-in customer's orders, newest first, with courier tracking. Unpaid (abandoned) checkouts are
 * left out. Unlike the sample version this one waits for the server, so use `await`.
 */
export async function listOrders(_email?: string | null): Promise<Order[]> {
  const user = await currentUser();
  if (!user) return [];
  const sb = getSupabase();
  const { data, error } = await sb
    .from("customer_orders")
    .select(ORDER_COLUMNS)
    .eq("user_id", user.id)
    .in("payment_status", ["paid", "cod"])
    .order("created_at", { ascending: false });
  if (error) throw new BackendError("server", friendly(error, "Could not load your orders."));
  const rows = (data ?? []) as unknown as OrderRow[];
  if (!rows.length) return [];
  const { data: events } = await sb
    .from("order_tracking_events")
    .select("order_id, status_label, activity, location, occurred_at")
    .in("order_id", rows.map((r) => r.id));
  return rows.map((r) => toOrder(r, (events ?? []) as EventRow[]));
}

/**
 * Live updates for My account: calls back with the fresh order list whenever the server changes an order
 * (payment confirmed, courier booked, shipped, delivered...). Returns an unsubscribe function.
 */
export function watchOrders(onChange: (orders: Order[]) => void): () => void {
  if (!isBackendConfigured || !inBrowser) return () => {};
  const sb = getSupabase();
  let stopped = false;
  let channel: ReturnType<SupabaseClient["channel"]> | null = null;
  const refresh = () => {
    if (!stopped) void listOrders().then((o) => !stopped && onChange(o), () => {});
  };
  void currentUser().then((user) => {
    if (!user || stopped) return;
    channel = sb
      .channel(`orders-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "customer_orders", filter: `user_id=eq.${user.id}` }, refresh)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "order_tracking_events" }, refresh)
      .subscribe();
  });
  return () => {
    stopped = true;
    if (channel) void sb.removeChannel(channel);
  };
}

// ─── Enquiries (contact form, product questions, bulk orders) ───────────────

/** Saves a message for the store; it appears in Admin → Enquiries. */
export async function saveEnquiry(input: EnquiryInput): Promise<void> {
  const name = (input.customer_name ?? input.name ?? "").trim();
  const email = (input.customer_email ?? input.email ?? "").trim();
  if (!name || !email.includes("@")) fail("server", "Please add your name and a valid email.");
  const user = await currentUser().catch(() => null);
  const productId = (input.product_id ?? "").trim();
  const row: Record<string, unknown> = {
    source: input.source ?? "contact",
    subject: input.subject ?? null,
    product_id: productId && isUuid(productId) ? productId : null,
    product_slug: input.product_slug ?? (productId && !isUuid(productId) ? productId : null),
    product_name: input.product_name ?? null,
    customer_name: name,
    customer_email: email,
    customer_phone: (input.customer_phone ?? input.phone ?? "").trim() || null,
    message: input.message ?? null,
    status: "new",
  };
  if (input.delivery_address) row.delivery_address = input.delivery_address;
  if (user) row.user_id = user.id;
  const { error } = await getSupabase().from("enquiries").insert(row);
  if (error) throw new BackendError("server", friendly(error, "Could not send your message. Please try again."));
}
