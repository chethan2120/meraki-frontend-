/**
 * What the admin portal can change on the website besides prices: the home page's slides, categories, banners and
 * films, the pictures at the top of the inner pages, the fonts, and each product's words and photos.
 *
 * Each part is one row of the store database's `site_settings` table (public to read, admins only to write), under a
 * key that starts with "web_", holding JSON. The older website at merakiblends.com shares the database but reads
 * its own tables, so nothing saved here changes it. A part with no row keeps the website's built-in content.
 *
 * Everything is checked as it is read: a value of the wrong shape, a picture from another address or a link that is
 * not a plain page is dropped, so a bad row can never break a page.
 */
import { imageExists } from "./images";
import type { CategoryTile, Collection, HomepageMedia, OfferPicture, PageHeroSlide, PageKey } from "./types";

export const CONTENT_KEYS = {
  hero: "web_home_hero",
  tiles: "web_home_tiles",
  media: "web_home_media",
  pages: "web_page_heroes",
  fonts: "web_fonts",
  product: (slug: string) => `web_product:${slug}`,
} as const;

const PRODUCT_KEY = "web_product:";

/* ---------- checks ---------- */

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : null);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Files uploaded from the admin portal: the store's own public storage, and nothing else. */
const STORED = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/[\w./%-]+$/i;

/** A picture that is safe to draw: one of the website's own files, or one uploaded to the store. */
export const picture = (v: unknown): string | null => {
  const s = text(v, 500);
  return s && ((s.startsWith("/") && imageExists(s)) || STORED.test(s)) ? s : null;
};

const film = (v: unknown): string | null => {
  const s = text(v, 500);
  return /^\/videos\/[\w-]+\.mp4$/.test(s) || STORED.test(s) ? s : null;
};

/** A page of this website, or a full https address. */
export const safeHref = (v: unknown): string | null => {
  const s = text(v, 300);
  return /^\/(?![/\\])/.test(s) || /^https:\/\/[^\s]+$/i.test(s) ? s : null;
};

function parse(raw: string | null | undefined): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/* ---------- home page slides ---------- */

/** One slide of the home page: a product, its words, and a photo of its own when one was uploaded. */
export interface HeroEdit {
  id: string;
  slug: string;
  active: boolean;
  title: string;
  tagline: string;
  text: string;
  /** Null: the website's own photo of the product. */
  photo: string | null;
  /** The colour at the edges of the photo (#rrggbb), which the slide's background continues. */
  color: string | null;
}

export function readHero(raw: string | null | undefined): HeroEdit[] | null {
  const slides = list(obj(parse(raw))?.slides)
    .map(obj)
    .filter((s): s is Obj => !!s && !!text(s.slug))
    .map((s, i) => ({
      id: text(s.id, 60).replace(/[^\w-]/g, "") || `slide-${i}`,
      slug: text(s.slug, 120),
      active: s.active !== false,
      title: text(s.title, 60),
      tagline: text(s.tagline, 90),
      text: text(s.text, 260),
      photo: picture(s.photo),
      color: /^#[0-9a-f]{6}$/i.test(text(s.color)) ? text(s.color) : null,
    }));
  return slides.length ? slides : null;
}

/* ---------- home page categories ---------- */

export function readTiles(raw: string | null | undefined): CategoryTile[] | null {
  const tiles = list(obj(parse(raw))?.tiles)
    .map(obj)
    .map((t, i): CategoryTile | null => {
      const label = text(t?.label, 40);
      const image = picture(t?.image_url);
      const slug = text(t?.slug, 60).toLowerCase().replace(/[^a-z0-9-]/g, "") || `category-${i + 1}`;
      const picked = list(t?.product_slugs).map((s) => text(s, 120)).filter(Boolean);
      const handPicked = t?.kind === "product_list";
      const href = handPicked ? `/shop/category/${slug}` : safeHref(t?.href);
      if (!t || !label || !image || !href) return null;
      return {
        id: text(t.id, 60) || `tile-${slug}`,
        slug,
        label,
        image_url: image,
        href,
        kind: handPicked ? "product_list" : href.startsWith("/shop") ? "shop_filter" : "anchor",
        sort_order: i,
        is_active: t.is_active !== false,
        empty_message: null,
        product_slugs: handPicked ? picked : undefined,
      };
    })
    .filter((t): t is CategoryTile => !!t);
  return tiles.length ? tiles : null;
}

/* ---------- banners and films ---------- */

function readOffer(v: unknown): OfferPicture | null {
  const o = obj(v);
  const image = picture(o?.image);
  return o && image ? { image, href: safeHref(o.href) ?? "/shop", alt: text(o.alt, 200) || "An offer from Meraki Blends" } : null;
}

/** The banners and films saved in the admin, over the website's own ones. */
export function readMedia(raw: string | null | undefined, own: HomepageMedia): HomepageMedia {
  const m = obj(parse(raw));
  if (!m) return own;
  return {
    offer_top: readOffer(m.offer_top),
    offer_category: readOffer(m.offer_category),
    offer_mid: readOffer(m.offer_mid),
    story_video: film(m.story_video) ?? own.story_video,
    why_meraki_video: film(m.why_meraki_video) ?? own.why_meraki_video,
    locations_video: film(m.locations_video) ?? own.locations_video,
  };
}

/* ---------- pictures at the top of the inner pages ---------- */

export function readPages(raw: string | null | undefined): Partial<Record<PageKey, PageHeroSlide[]>> {
  const pages = obj(parse(raw)) ?? {};
  const out: Partial<Record<PageKey, PageHeroSlide[]>> = {};
  for (const [key, value] of Object.entries(pages)) {
    const slides = list(value)
      .map(obj)
      .map((s): PageHeroSlide | null => {
        const wide = picture(s?.image_url);
        if (!s || !wide) return null;
        const mid = picture(s.image_url_tablet) ?? wide;
        return { image_url: wide, image_url_tablet: mid, image_url_mobile: picture(s.image_url_mobile) ?? mid, alt: text(s.alt, 200) };
      })
      .filter((s): s is PageHeroSlide => !!s);
    if (slides.length) out[key as PageKey] = slides;
  }
  return out;
}

/* ---------- fonts ---------- */

export interface FontChoice { heading: string | null; body: string | null }
export interface FontOption { name: string; note: string; /** the family's part of a Google Fonts address */ css: string }

/** The website's own two fonts are chosen by leaving the setting empty. */
export const HOUSE_FONTS = { heading: "Fraunces", body: "Jost" } as const;

export const HEADING_FONTS: FontOption[] = [
  { name: "Playfair Display", note: "Classic and high contrast", css: "Playfair+Display:ital,wght@0,400..700;1,400..700" },
  { name: "Cormorant Garamond", note: "Light and delicate", css: "Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500" },
  { name: "Bodoni Moda", note: "Fashion magazine", css: "Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700" },
  { name: "Lora", note: "Warm and easy to read", css: "Lora:ital,wght@0,400..700;1,400..700" },
  { name: "EB Garamond", note: "Old book style", css: "EB+Garamond:ital,wght@0,400..700;1,400..700" },
  { name: "Noto Serif", note: "Plain and steady, as on the old website", css: "Noto+Serif:ital,wght@0,400..700;1,400..700" },
  { name: "Cinzel", note: "Roman capitals", css: "Cinzel:wght@400..700" },
];

export const BODY_FONTS: FontOption[] = [
  { name: "DM Sans", note: "Clean and friendly", css: "DM+Sans:ital,wght@0,400..700;1,400..700" },
  { name: "Montserrat", note: "Wide and modern", css: "Montserrat:ital,wght@0,400..700;1,400..700" },
  { name: "Poppins", note: "Round", css: "Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400" },
  { name: "Lato", note: "Neutral", css: "Lato:ital,wght@0,400;0,700;1,400" },
  { name: "Work Sans", note: "Good at small sizes", css: "Work+Sans:ital,wght@0,400..700;1,400..700" },
  { name: "Noto Serif", note: "With small feet, as on the old website", css: "Noto+Serif:ital,wght@0,400..700;1,400..700" },
];

const known = (options: FontOption[], v: unknown) => options.find((o) => o.name === text(v))?.name ?? null;

export function readFonts(raw: string | null | undefined): FontChoice {
  const f = obj(parse(raw));
  return { heading: known(HEADING_FONTS, f?.heading), body: known(BODY_FONTS, f?.body) };
}

/** The stylesheet address for the chosen fonts, or null when both are the website's own. */
export function fontsHref(f: FontChoice): string | null {
  const css = new Set<string>();
  const h = HEADING_FONTS.find((o) => o.name === f.heading);
  const b = BODY_FONTS.find((o) => o.name === f.body);
  if (h) css.add(h.css);
  if (b) css.add(b.css);
  return css.size ? `https://fonts.googleapis.com/css2?${[...css].map((c) => `family=${c}`).join("&")}&display=swap` : null;
}

/* ---------- products ---------- */

/** A product's words and photos as changed in the admin. A field that is missing keeps the website's own. */
export interface ProductEdit {
  /** False hides a product from the website. A product added in the admin shows only while this is true. */
  on?: boolean;
  collection?: Collection;
  category?: string;
  family?: string | null;
  short_description?: string;
  description?: string;
  notes_top?: string[];
  notes_heart?: string[];
  notes_base?: string[];
  image_urls?: string[];
  featured_signature?: boolean;
}

export function readProductEdit(raw: string | null | undefined): ProductEdit | null {
  const e = obj(parse(raw));
  if (!e) return null;
  const out: ProductEdit = {};
  if (typeof e.on === "boolean") out.on = e.on;
  if (e.collection === "men" || e.collection === "women" || e.collection === "unisex" || e.collection === null) out.collection = e.collection;
  if (text(e.category)) out.category = text(e.category, 60);
  if ("family" in e) out.family = text(e.family, 60) || null;
  if (typeof e.short_description === "string") out.short_description = text(e.short_description, 400);
  if (text(e.description)) out.description = text(e.description, 4000);
  for (const k of ["notes_top", "notes_heart", "notes_base"] as const) {
    if (Array.isArray(e[k])) out[k] = list(e[k]).map((n) => text(n, 60)).filter(Boolean);
  }
  const photos = list(e.image_urls).map(picture).filter((p): p is string => !!p);
  if (photos.length) out.image_urls = photos;
  if (typeof e.featured_signature === "boolean") out.featured_signature = e.featured_signature;
  return out;
}

/** Every product edit among the saved rows, by the product's slug. */
export function readProductEdits(rows: Map<string, string>): Map<string, ProductEdit> {
  const out = new Map<string, ProductEdit>();
  for (const [key, value] of rows) {
    if (!key.startsWith(PRODUCT_KEY)) continue;
    const edit = readProductEdit(value);
    if (edit) out.set(key.slice(PRODUCT_KEY.length), edit);
  }
  return out;
}
