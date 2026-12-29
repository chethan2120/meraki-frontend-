/**
 * The signed-in customer's wishlist in the store database (table customer_wishlist), so it is the same on every phone
 * and computer they sign in on. The table's row rules let each customer read and change only their own rows.
 *
 * The database knows a product by its own id and the website by its slug, so everything here is by slug.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { BACKEND_LIVE } from "./api";

let client: Promise<SupabaseClient> | null = null;
const db = () => (client ??= import("./meraki-backend").then((b) => b.getSupabase()));

/** The database's own id of each product, looked up once. */
const ids = new Map<string, string>();
async function idsFor(slugs: string[]): Promise<Map<string, string>> {
  const missing = slugs.filter((s) => !ids.has(s));
  if (missing.length) {
    const { data, error } = await (await db()).from("products").select("id, slug").in("slug", missing);
    if (error) throw error;
    for (const r of (data ?? []) as { id: string; slug: string }[]) ids.set(r.slug, r.id);
  }
  return ids;
}

async function userId(): Promise<string | null> {
  return (await (await db()).auth.getSession()).data.session?.user.id ?? null;
}

/** The saved products' slugs, newest first. Null when there is no store database or nobody is signed in to it. */
export async function loadWishlist(): Promise<string[] | null> {
  if (!BACKEND_LIVE || !(await userId())) return null;
  const { data, error } = await (await db())
    .from("customer_wishlist")
    .select("created_at, products(slug)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  type Row = { products: { slug: string } | { slug: string }[] | null };
  return ((data ?? []) as Row[]).map((r) => (Array.isArray(r.products) ? r.products[0]?.slug : r.products?.slug)).filter((s): s is string => !!s);
}

/** Adds products to the account's wishlist. One that is already there is left as it is. */
export async function addWishes(slugs: string[]): Promise<void> {
  if (!BACKEND_LIVE || !slugs.length) return;
  const user = await userId();
  if (!user) throw new Error("Please sign in again.");
  const known = await idsFor(slugs);
  const rows = slugs.map((s) => known.get(s)).filter((id): id is string => !!id).map((product_id) => ({ user_id: user, product_id }));
  if (!rows.length) throw new Error("This product cannot be saved yet.");
  const { error } = await (await db()).from("customer_wishlist").upsert(rows, { onConflict: "user_id,product_id", ignoreDuplicates: true });
  if (error) throw error;
}

export async function removeWish(slug: string): Promise<void> {
  if (!BACKEND_LIVE) return;
  const user = await userId();
  if (!user) throw new Error("Please sign in again.");
  const id = (await idsFor([slug])).get(slug);
  if (!id) return;
  const { error } = await (await db()).from("customer_wishlist").delete().eq("user_id", user).eq("product_id", id);
  if (error) throw error;
}
