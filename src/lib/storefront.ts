/**
 * Puts the website's catalogue together: its own products (lib/data/products.ts), the prices, sizes, stock and names in
 * the store database, and the words and photos changed in the admin portal. Used by the website and by the admin's
 * own product pages, so both always show the same thing.
 */
import { isLiveProduct } from "./catalog";
import type { ProductEdit } from "./content";
import { products as ownProducts } from "./data/products";
import type { Collection, Product, ShopLine, SizeOption } from "./types";

export const STORE_COLUMNS =
  "id,slug,name,shop_line,collection,category,family,concentration,price_aed,size_ml,size_unit,size_tier,flower_count,size_options,stock_qty,pack_label,short_description,description,notes_top,notes_heart,notes_base,featured_signature,created_at";

/** A row of the store database's `products` table. */
export interface StoreRow {
  id: string;
  slug: string;
  name: string;
  shop_line: string | null;
  collection: string | null;
  category: string | null;
  family: string | null;
  concentration: string | null;
  price_aed: number | string;
  size_ml: number | null;
  size_unit: string | null;
  size_tier: string | null;
  flower_count: number | null;
  size_options: { ml?: number | null; price_aed?: number | string }[] | null;
  stock_qty: number | null;
  pack_label: string | null;
  short_description: string | null;
  description: string | null;
  notes_top: string[] | null;
  notes_heart: string[] | null;
  notes_base: string[] | null;
  featured_signature: boolean | null;
  created_at: string;
}

/** The website's own version of a product, before the database and the admin's changes. */
export const ownProduct = (slug: string): Product | null => ownProducts.find((p) => p.slug === slug) ?? null;

const priced = (r: StoreRow) =>
  [{ ml: r.size_ml, price: Number(r.price_aed) }, ...(r.size_options ?? []).map((o) => ({ ml: o.ml ?? null, price: Number(o.price_aed) }))]
    .filter((o) => Number.isFinite(o.price) && o.price > 0);

/** Bottle sizes, smallest first, each once. */
const bottles = (r: StoreRow): SizeOption[] =>
  priced(r)
    .filter((o): o is { ml: number; price: number } => !!o.ml)
    .filter((o, i, all) => all.findIndex((x) => x.ml === o.ml) === i)
    .map((o) => ({ ml: o.ml, price_aed: o.price }))
    .sort((a, b) => a.ml - b.ml);

/**
 * A product of the website with the database's name, prices, sizes and stock. The database is what checkout charges, so
 * the page must show the same numbers. Sizes the database does not sell are left off the page.
 */
export function withStoreRow(p: Product, r: StoreRow | undefined): Product {
  if (!r) return p;
  // a pack's name in the database carries its size ("… (Pack of 4)"), which the website shows apart from the name
  const base = { ...p, name: p.pack_label ? p.name : r.name?.trim() || p.name, stock_qty: typeof r.stock_qty === "number" ? r.stock_qty : p.stock_qty };
  if (p.size_options.length && p.size_options.every((o) => o.ml)) {
    const sizes = bottles(r);
    if (!sizes.length) return base;
    // the size the page opens on: the website's usual one if it is still sold, else the largest
    const shown = sizes.find((o) => o.ml === p.size_ml) ?? sizes[sizes.length - 1];
    return { ...base, size_options: sizes, price_aed: shown.price_aed, size_ml: shown.ml };
  }
  const db = priced(r);
  const own = db.find((o) => o.ml === p.size_ml) ?? db[0];
  return own ? { ...base, price_aed: own.price } : base;
}

/** A product's words and photos as changed in the admin. */
export function withEdit(p: Product, e: ProductEdit | undefined): Product {
  if (!e) return p;
  const { on: _on, image_urls, ...words } = e;
  void _on;
  return { ...p, ...words, ...(image_urls?.length ? { image_url: image_urls[0], image_urls } : {}) };
}

const collectionOf = (v: string | null): Collection => (v === "men" || v === "women" || v === "unisex" ? v : null);
const shopLineOf = (v: string | null): ShopLine => (v === "soaps" || v === "candles" ? v : null);
/** The old admin writes a dash where there is nothing to say. */
const said = (v: string | null) => (v && !/^[\s—–-]+$/.test(v) ? v : "");

/** A product that was added in the admin: it exists only in the database, with its photos in the admin's changes. */
export function fromStoreRow(r: StoreRow): Product {
  const sizes = bottles(r);
  const minis = (r.size_ml ?? 0) <= 10 || /mini/i.test(r.name);
  const shown = minis ? null : sizes[sizes.length - 1];
  return {
    id: r.id,
    slug: r.slug,
    name: r.pack_label ? r.name.replace(/\s*\((?:pack|set) of \d+\)\s*$/i, "") : r.name,
    collection: collectionOf(r.collection),
    shop_line: shopLineOf(r.shop_line),
    category: said(r.category) || "Perfume",
    family: said(r.family) || null,
    concentration: said(r.concentration) || null,
    price_aed: shown?.price_aed ?? (Number(r.price_aed) || 0),
    size_ml: shown?.ml ?? r.size_ml,
    size_unit: r.size_unit === "gm" ? "gm" : "ml",
    size_tier: r.size_tier,
    flower_count: r.flower_count,
    size_options: shown ? sizes : [],
    pack_label: r.pack_label,
    short_description: said(r.short_description),
    description: said(r.description),
    notes_top: r.notes_top ?? [],
    notes_heart: r.notes_heart ?? [],
    notes_base: r.notes_base ?? [],
    image_url: "",
    image_urls: [],
    stock_qty: r.stock_qty ?? 0,
    featured_signature: !!r.featured_signature,
    featured_minis: false,
    featured_soaps: false,
    featured_candles: false,
    homepage_category_tile_id: null,
    created_at: r.created_at,
  };
}

/**
 * Every product on sale on the website. Its own products show unless they are hidden in the admin; a product that is
 * only in the database shows once it was put on the website there and has a photo and a price.
 */
export function catalogue(rows: Map<string, StoreRow> | null, edits: Map<string, ProductEdit>): Product[] {
  const own = ownProducts
    .filter((p) => isLiveProduct(p) && edits.get(p.slug)?.on !== false)
    .map((p) => withEdit(withStoreRow(p, rows?.get(p.slug)), edits.get(p.slug)));
  const added = [...(rows?.values() ?? [])]
    .filter((r) => edits.get(r.slug)?.on === true && !ownProduct(r.slug))
    .map((r) => withEdit(fromStoreRow(r), edits.get(r.slug)))
    .filter((p) => p.image_url && p.price_aed > 0 && isLiveProduct(p));
  return [...own, ...added];
}
