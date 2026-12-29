"use client";

/**
 * What the admin portal saves for the website itself: products with their words and photos, and the home page, page
 * pictures and fonts (the "web_…" rows described in lib/content.ts). Browser only, as the signed-in admin.
 */
import { change, msg, refreshWebsite, sb, sizesOf, sizesPatch, type AdminSize } from "./admin";
import { packSize, productType, slugify } from "./catalog";
import { CONTENT_KEYS, readProductEdit, readProductEdits, type ProductEdit } from "./content";
import { products as ownProducts } from "./data/products";
import { STORE_COLUMNS, fromStoreRow, ownProduct, withEdit, withStoreRow, type StoreRow } from "./storefront";
import type { Collection, Product } from "./types";

/* ---------- the saved rows ---------- */

export async function readContent(key?: string): Promise<Map<string, string>> {
  const q = (await sb()).from("site_settings").select("key, value");
  const { data, error } = await (key ? q.eq("key", key) : q.like("key", "web\\_%"));
  if (error) throw msg(error, "Could not load what is saved for the website.");
  return new Map(((data ?? []) as { key: string; value: string | null }[]).map((r) => [r.key, r.value ?? ""]));
}

/** Saves one part of the website, or with null puts the website's own back, and shows it on the website at once. */
export async function writeContent(key: string, value: unknown | null): Promise<void> {
  const table = (await sb()).from("site_settings");
  if (value === null) {
    const { error } = await table.delete().eq("key", key);
    if (error) throw msg(error, "Could not save.");
    // a refused delete answers "no error, nothing done": make sure it is gone
    if ((await readContent(key)).has(key)) throw new Error("Nothing was saved. Sign out, sign in again as an admin, and retry.");
  } else {
    await change(table.upsert({ key, value: JSON.stringify(value) }, { onConflict: "key" }).select("key"), "Could not save.");
  }
  await refreshWebsite();
}

/* ---------- products ---------- */

export type ItemKind = "perfume" | "minis" | "off";

/** A product as the admin manages it: its row in the store database, the website's own version, and the changes saved here. */
export interface AdminItem {
  slug: string;
  row: StoreRow | null;
  /** Null for a product that was added in an admin portal. */
  own: Product | null;
  edit: ProductEdit | null;
  /** The product as the website shows it, or would. */
  view: Product;
  kind: ItemKind;
  on: boolean;
}

/** Perfumes and minis packs are sold on the website. Soaps, candles and the single mini are not. */
const kindOf = (p: Product): ItemKind => {
  const t = productType(p);
  return t === "perfume" ? "perfume" : t === "minis" && packSize(p) ? "minis" : "off";
};

function item(slug: string, row: StoreRow | null, edit: ProductEdit | null): AdminItem | null {
  const own = ownProduct(slug);
  if (!own && !row) return null;
  const view = withEdit(own ? withStoreRow(own, row ?? undefined) : fromStoreRow(row!), edit ?? undefined);
  const kind = kindOf(view);
  return { slug, row, own, edit, view, kind, on: kind !== "off" && (own ? edit?.on !== false : edit?.on === true && !!view.image_url) };
}

/** The same product after its row or its changes were saved. */
export const remake = (it: AdminItem, next: { row?: Partial<StoreRow>; edit?: ProductEdit | null }): AdminItem =>
  item(it.slug, it.row && { ...it.row, ...next.row }, next.edit === undefined ? it.edit : next.edit) ?? it;

export async function listItems(): Promise<AdminItem[]> {
  const client = await sb();
  const [{ data, error }, saved] = await Promise.all([client.from("products").select(STORE_COLUMNS).order("name"), readContent()]);
  if (error) throw msg(error, "Could not load products.");
  const rows = new Map(((data ?? []) as unknown as StoreRow[]).map((r) => [r.slug, r]));
  const edits = readProductEdits(saved);
  // the website's own order first, then the products added later
  const slugs = [...ownProducts.map((p) => p.slug), ...[...rows.keys()].filter((s) => !ownProduct(s))];
  return slugs.map((s) => item(s, rows.get(s) ?? null, edits.get(s) ?? null)).filter((x): x is AdminItem => !!x);
}

export const itemSizes = (row: StoreRow): AdminSize[] => sizesOf(row);

/** Shows a product on the website, or takes it off. Its price, orders and photos are kept. */
export async function setOnWebsite(it: AdminItem, on: boolean): Promise<ProductEdit> {
  if (on && !it.view.image_url) throw new Error("Add a photo first, then put it on the website.");
  const key = CONTENT_KEYS.product(it.slug);
  const edit: ProductEdit = { ...(readProductEdit((await readContent(key)).get(key)) ?? {}) };
  if (it.own && on) delete edit.on;
  else edit.on = on;
  await writeContent(key, Object.keys(edit).length ? edit : null);
  return edit;
}

/** What the product form holds. */
export interface ItemForm {
  name: string;
  collection: Collection;
  category: string;
  family: string;
  short_description: string;
  description: string;
  notes_top: string[];
  notes_heart: string[];
  notes_base: string[];
  image_urls: string[];
  featured_signature: boolean;
  sizes: AdminSize[];
  stock: number;
  /** Minis packs: how many 10 ml bottles. */
  pack: number;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Only what differs from the website's own product is kept, so later improvements to the website still reach the rest. */
function editFrom(f: ItemForm, own: Product, on: boolean): ProductEdit {
  const e: ProductEdit = {};
  if (!on) e.on = false;
  if (!same(f.collection, own.collection)) e.collection = f.collection;
  if (f.category && f.category !== own.category) e.category = f.category;
  if (!same(f.family || null, own.family)) e.family = f.family || null;
  if (f.short_description !== own.short_description) e.short_description = f.short_description;
  if (f.description && f.description !== own.description) e.description = f.description;
  for (const k of ["notes_top", "notes_heart", "notes_base"] as const) if (!same(f[k], own[k])) e[k] = f[k];
  if (f.image_urls.length && !same(f.image_urls, own.image_urls)) e.image_urls = f.image_urls;
  if (f.featured_signature !== own.featured_signature) e.featured_signature = f.featured_signature;
  return e;
}

const packName = (f: ItemForm) => (f.pack > 1 ? `${f.name} (Pack of ${f.pack})` : f.name);

/** The product's row in the store database. The words are kept there for products added here (see fromStoreRow). */
const wordsRow = (f: ItemForm) => ({
  collection: f.collection ?? "unisex",
  category: f.category || "Perfume",
  family: f.family || "—",
  short_description: f.short_description || "—",
  description: f.description || "—",
  notes_top: f.notes_top,
  notes_heart: f.notes_heart,
  notes_base: f.notes_base,
  featured_signature: f.featured_signature,
  image_url: f.image_urls[0] ?? null,
  image_urls: f.image_urls,
});

/** Saves a product. Prices, stock and the name are what checkout uses; the rest is the website's page. */
export async function saveItem(it: AdminItem, f: ItemForm, on: boolean): Promise<void> {
  if (it.row) {
    const isPack = !!it.view.pack_label;
    const patch = {
      ...sizesPatch(f.sizes),
      stock_qty: Math.max(0, Math.round(f.stock)),
      // the website keeps its own packs' names; one added here carries its size in the database
      ...(it.own && isPack ? {} : { name: isPack ? packName(f) : f.name }),
      ...(it.own ? {} : wordsRow(f)),
    };
    await change((await sb()).from("products").update(patch).eq("id", it.row.id).select("id"), "Could not save the product.");
  }
  const edit: ProductEdit = it.own ? editFrom(f, it.own, on) : { on, ...(f.image_urls.length ? { image_urls: f.image_urls } : {}) };
  await writeContent(CONTENT_KEYS.product(it.slug), Object.keys(edit).length ? edit : null);
}

/** An address for a new product that no other product has. */
export function freeSlug(name: string, taken: Set<string>): string {
  const base = slugify(name) || "perfume";
  let slug = base;
  for (let n = 2; taken.has(slug) || slug === "new"; n += 1) slug = `${base}-${n}`;
  return slug;
}

export async function createItem(f: ItemForm, on: boolean): Promise<string> {
  const client = await sb();
  const { data, error } = await client.from("products").select("slug");
  if (error) throw msg(error, "Could not add the product.");
  const taken = new Set([...ownProducts.map((p) => p.slug), ...((data ?? []) as { slug: string }[]).map((r) => r.slug)]);
  const slug = freeSlug(packName(f), taken);
  const row = {
    slug,
    name: packName(f),
    ...wordsRow(f),
    ...sizesPatch(f.sizes),
    concentration: "Eau de Parfum",
    size_unit: "ml",
    pack_label: f.pack > 1 ? `Pack of ${f.pack}` : null,
    stock_qty: Math.max(0, Math.round(f.stock)),
  };
  await change(client.from("products").insert(row).select("id"), "Could not add the product.", "A product with this name already exists.");
  await writeContent(CONTENT_KEYS.product(slug), { on, image_urls: f.image_urls });
  return slug;
}

/** Removes a product that was added in an admin portal. Orders keep their own copy of its name and price. */
export async function deleteItem(it: AdminItem): Promise<void> {
  if (it.own || !it.row) throw new Error("This product is part of the website. Turn off “On the website” instead.");
  await change((await sb()).from("products").delete().eq("id", it.row.id).select("id"), "Could not delete the product.");
  await writeContent(CONTENT_KEYS.product(it.slug), null);
}
