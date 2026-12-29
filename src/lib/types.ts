/**
 * Data shapes. Field names mirror the Supabase backend exactly (see brief, part 5),
 * so real rows can replace the sample data without renaming anything.
 */

export type Collection = "women" | "men" | "unisex" | null;
export type ShopLine = "soaps" | "candles" | null;

export interface SizeOption {
  ml: number | null;
  price_aed: number;
  size_tier?: string | null;
  flower_count?: number | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  collection: Collection;
  shop_line: ShopLine;
  /** Perfumes: scent family. Soaps/candles: product type. */
  category: string;
  /** Perfumes: finer family, e.g. "Floral Fruity". */
  family: string | null;
  /** Perfumes: "Eau de Parfum". Soaps: skin type. Candles: burn time. */
  concentration: string | null;
  /** Price in rupees (legacy column name). */
  price_aed: number;
  size_ml: number | null;
  size_unit: "ml" | "gm" | null;
  size_tier: string | null;
  flower_count: number | null;
  size_options: SizeOption[];
  pack_label: string | null;
  short_description: string;
  description: string;
  notes_top: string[];
  notes_heart: string[];
  notes_base: string[];
  image_url: string;
  image_urls: string[];
  stock_qty: number;
  featured_signature: boolean;
  featured_minis: boolean;
  featured_soaps: boolean;
  featured_candles: boolean;
  homepage_category_tile_id: string | null;
  created_at: string;
}

/** Inner-page header image. The image fields match the live page_hero_slides table. */
export interface PageHeroSlide {
  image_url: string;
  image_url_tablet: string;
  image_url_mobile: string;
  alt: string;
}

export type PageKey = "default" | "collections" | "story" | "why" | "soaps" | "locations" | "contact";

export type TileKind = "shop_filter" | "product_list" | "anchor";

/** A banner on the home page: a finished picture (its words are part of it) that leads to a page. */
export interface OfferPicture {
  image: string;
  href: string;
  /** What the picture says, for screen readers. */
  alt: string;
}

export interface CategoryTile {
  id: string;
  slug: string;
  label: string;
  image_url: string;
  href: string;
  kind: TileKind;
  sort_order: number;
  is_active: boolean;
  empty_message: string | null;
  /** For a "product_list" tile: the products picked for it in the admin. */
  product_slugs?: string[];
}

export interface HomepageMedia {
  offer_top: OfferPicture | null;
  offer_category: OfferPicture | null;
  offer_mid: OfferPicture | null;
  story_video: string | null;
  why_meraki_video: string | null;
  locations_video: string | null;
}

export interface ShippingSettings {
  shipping_enabled: boolean;
  shipping_fee: number;
  cod_enabled: boolean;
  /** null = no limit */
  cod_limit: number | null;
  cod_requires_confirmation: boolean;
}

export interface Coupon {
  code: string;
  percent_off: number;
  is_active: boolean;
}

export interface Profile {
  full_name: string;
  mobile: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  avatar_url: string | null;
}

/**
 * "paid" / "cod_pending" until the parcel moves, then the courier stage. From the store's backend also:
 * "confirming" (paid, the payment check still finishing), "processing" (being prepared) and "returned".
 */
export type OrderStatus =
  | "paid" | "confirming" | "cod_pending" | "processing" | "packed" | "shipped" | "out_for_delivery" | "delivered" | "cancelled" | "returned";

export interface TrackingEvent {
  at: string;
  label: string;
  location?: string;
}

/** One perfume in a minis pack, as the buyer chose it: `qty` bottles of it. */
export interface PackScent {
  product_id: string;
  name: string;
  qty: number;
}

export interface Order {
  id: string;
  order_number: string;
  created_at: string;
  product_id: string;
  product_name: string;
  product_image: string;
  size_label: string | null;
  /**
   * Minis packs only: the perfumes the buyer chose for the pack (the quantities add up to the pack
   * size). Null or absent for anything else. NEW: the orders table needs a `pack_scents` jsonb
   * column for it (see README).
   */
  pack_scents?: PackScent[] | null;
  price: number;
  discount: number;
  shipping: number;
  total: number;
  payment_method: "razorpay" | "cod";
  status: OrderStatus;
  tracking: TrackingEvent[];
  /** From the store's backend (absent in the sample data): */
  product_slug?: string;
  /** ready-to-show wording for `status` */
  status_label?: string;
  courier_name?: string | null;
  awb_code?: string | null;
  tracking_url?: string | null;
  expected_delivery?: string | null;
}

export interface Enquiry {
  source: string;
  subject: string;
  product?: string | null;
  name: string;
  email: string;
  phone?: string;
  message?: string;
}
