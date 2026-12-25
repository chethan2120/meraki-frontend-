/**
 * The homepage campaign: five scenes, each a product photograph set in a ground of its own colours,
 * with live words beside it. Names, notes, sizes and prices come from the catalogue, so a price
 * changed in the admin changes here too; the descriptions are the client's own banner copy.
 *
 * TODO(supabase): the live homepage_hero_slides table holds pictures with the words printed in them.
 * To manage these scenes from the admin it needs, per slide: product_slug (or a link), kicker, title,
 * tagline, text, cta_label, cta_href, photo url, photo layout ("cover" | "float" | "prints"), focus
 * and the ground colour. Until then the scenes live here.
 */
import type { Product } from "@/lib/types";
import { priceLabel, sizeLabel } from "@/lib/catalog";
import { waLink } from "@/lib/data/site";

export interface ScenePhoto {
  src: string;
  w: number;
  h: number;
  alt: string;
}

export interface HeroScene {
  id: string;
  /** Short name for the slide picker. */
  name: string;
  kicker: string;
  /** Display title; a "\n" marks a chosen line break. */
  title: string;
  tagline: string;
  text: string;
  /** Small facts under the text: the notes of a perfume, or the occasions for gifts. */
  facts: { label: string; value: string }[];
  /** Size and price, beside the main button. */
  meta: string | null;
  cta: { label: string; href: string };
  alt: { label: string; href: string; external?: boolean };
  /** "light" words on a dark ground, or "dark" words on a light one. */
  tone: "light" | "dark";
  /**
   * How the photograph sits:
   *  - cover:  it fills the scene, `focus` keeps the bottle in view (a scene photographed wide);
   *  - float:  the whole photograph, its edges melting into the ground (a studio shot);
   *  - prints: photographs laid on the ground like prints (the gift scene).
   */
  layout: "cover" | "float" | "prints";
  focus?: { desktop: string; mobile: string };
  photo: ScenePhoto;
  /** cover: a phone composition of the same photograph (a crop around the bottle), so phones get a sharp, small file. */
  phonePhoto?: ScenePhoto;
  /** prints: a second photograph, shown on wide screens; `crop` keeps its lower part (the box, not the words printed above it). */
  second?: ScenePhoto & { crop: { ratio: number; focus: string } };
  /**
   * CSS colours of the scene. `ground` is sampled from the edges of the photograph so the two meet
   * without a seam; `solid` is its plain colour (shown while the photograph loads, and where it fades).
   */
  colors: { ground: string; solid: string; ink: string; soft: string; accent: string; scrim?: string };
}

const GIFT_TEXT = "Hello Meraki Blends, I would like to order a gift hamper.";

interface PerfumeSeed {
  slug: string;
  id: string;
  title: string;
  tagline: string;
  /** The client's banner words (Scarlet's banner lists only notes; see there). */
  text: string;
  alt: HeroScene["alt"];
  layout: HeroScene["layout"];
  focus?: HeroScene["focus"];
  photo: ScenePhoto;
  phonePhoto?: ScenePhoto;
  colors: HeroScene["colors"];
}

const perfumeSeeds: PerfumeSeed[] = [
  {
    id: "osm",
    slug: "luxury-in-every-drop",
    title: "OSM",
    tagline: "Timeless elegance",
    text: "A refined fusion of smoky oud, warm amber, and delicate florals that embodies timeless luxury.",
    alt: { label: "Shop all perfume", href: "/shop?type=perfume" },
    layout: "cover",
    // where the frame is narrower than the photograph, the bottle (at 49% across) moves right of centre, clear of the words
    focus: { desktop: "15% 50%", mobile: "50% 52%" },
    photo: { src: "/images/page-hero/osm-mid.webp", w: 1780, h: 884, alt: "OSM eau de parfum standing in still water before a setting sun, with pieces of oud and white flowers" },
    phonePhoto: { src: "/images/campaign/osm-square.webp", w: 890, h: 884, alt: "OSM eau de parfum standing in still water before a setting sun, with white flowers" },
    colors: {
      ground: "#2d1b0f",
      solid: "#2d1b0f",
      ink: "#fbf4e8",
      soft: "rgb(251 244 232 / 0.8)",
      accent: "#e6c78f",
      scrim:
        "linear-gradient(90deg, rgb(22 12 5 / 0.84) 0%, rgb(22 12 5 / 0.66) 24%, rgb(22 12 5 / 0.26) 44%, rgb(22 12 5 / 0) 60%), linear-gradient(0deg, rgb(20 11 5 / 0.5) 0%, rgb(20 11 5 / 0) 24%)",
    },
  },
  {
    id: "midnight-saffron",
    slug: "spice-meets-sophistication",
    title: "Midnight\nSaffron",
    tagline: "Spice meets sophistication",
    text: "A mysterious blend of warm saffron, rich spices, and deep woody notes crafted for unforgettable evenings.",
    alt: { label: "Perfume for him", href: "/shop?collection=men" },
    layout: "float",
    photo: { src: "/images/products/spice-meets-sophistication-0.webp", w: 1080, h: 1080, alt: "Midnight Saffron eau de parfum in gold light, smoke curling behind it" },
    colors: {
      ground:
        "radial-gradient(62% 92% at 67% 60%, #040303 0%, #040303 40%, rgb(4 3 3 / 0) 74%), radial-gradient(40% 55% at 70% 18%, rgb(196 150 78 / 0.1) 0%, rgb(196 150 78 / 0) 70%), linear-gradient(90deg, #1f0b11 0%, #14070b 32%, #080405 56%, #040303 100%)",
      solid: "#060404",
      ink: "#f7efe3",
      soft: "rgb(247 239 227 / 0.74)",
      accent: "#d6b26e",
    },
  },
  {
    id: "scarlet",
    slug: "seductive",
    title: "Scarlet",
    tagline: "Seductive",
    // The banner gives only the notes, so this line is the catalogue's vibe and best-for, as written there.
    text: "Alluring, intimate and sophisticated: a floral amber for evenings and date nights.",
    alt: { label: "Perfume for her", href: "/shop?collection=women" },
    layout: "float",
    photo: { src: "/images/products/seductive-0.webp", w: 1080, h: 1080, alt: "Scarlet eau de parfum among rose petals and warm light" },
    colors: {
      ground:
        "radial-gradient(58% 80% at 67% 64%, rgb(128 44 42 / 0.9) 0%, rgb(128 44 42 / 0) 72%), linear-gradient(180deg, #3d0d14 0%, #4b1119 46%, #561820 100%)",
      solid: "#4b1119",
      ink: "#fbf1ec",
      soft: "rgb(251 241 236 / 0.78)",
      accent: "#efc6b8",
    },
  },
  {
    id: "rydr",
    slug: "built-for-the-journey",
    title: "RYDR",
    tagline: "Built for the journey",
    text: "A vibrant burst of crisp citrus, fresh woods, and clean musky notes designed for the modern explorer.",
    alt: { label: "Perfume for him", href: "/shop?collection=men" },
    layout: "float",
    photo: { src: "/images/products/built-for-the-journey-0.webp", w: 1080, h: 1080, alt: "RYDR eau de parfum on earth and moss against deep green" },
    colors: {
      ground:
        "radial-gradient(60% 86% at 67% 55%, #11281a 0%, rgb(17 40 26 / 0) 72%), linear-gradient(0deg, rgb(86 70 46 / 0.5) 0%, rgb(86 70 46 / 0) 15%), linear-gradient(90deg, #111512 0%, #0d1811 42%, #0c1d12 100%)",
      solid: "#0d1a11",
      ink: "#f2eee3",
      soft: "rgb(242 238 227 / 0.76)",
      accent: "#c9a172",
    },
  },
];

/** Builds the scenes from the live catalogue. A perfume no longer in the catalogue drops out. */
export function heroScenes(products: Product[]): HeroScene[] {
  const scenes: HeroScene[] = [];
  for (const s of perfumeSeeds) {
    const p = products.find((x) => x.slug === s.slug);
    if (!p) continue;
    const forWho = p.collection === "women" ? "For her" : p.collection === "men" ? "For him" : null;
    const notes = [
      { label: "Top", value: p.notes_top.join(", ") },
      { label: "Heart", value: p.notes_heart.join(", ") },
      { label: "Base", value: p.notes_base.join(", ") },
    ].filter((n) => n.value && n.value !== "–");
    const size = sizeLabel(p);
    scenes.push({
      id: s.id,
      name: s.title.replace("\n", " "),
      kicker: [p.concentration ?? "Eau de parfum", p.family, forWho].filter(Boolean).join(" · "),
      title: s.title,
      tagline: s.tagline,
      text: s.text,
      facts: [...notes, { label: size ?? "Price", value: priceLabel(p) }],
      meta: [size, priceLabel(p)].filter(Boolean).join(" · ") || null,
      cta: { label: `Explore ${s.title.replace("\n", " ")}`, href: `/product/${p.slug}` },
      alt: s.alt,
      tone: "light",
      layout: s.layout,
      focus: s.focus,
      photo: s.photo,
      phonePhoto: s.phonePhoto,
      colors: s.colors,
    });
  }

  scenes.push({
    id: "gift-hampers",
    name: "Gift hampers",
    kicker: "Gifting · Made to order",
    title: "Gift\nhampers",
    tagline: "Crafted by soul, wrapped with love",
    text: "Perfume, handmade soap and candles, packed in a box. Tell us the occasion and your budget on WhatsApp, and we will suggest what goes inside.",
    facts: [{ label: "For", value: "Birthdays · Weddings · Diwali · Corporate gifts" }],
    meta: null,
    cta: { label: "Shop gift hampers", href: "/shop#hampers" },
    alt: { label: "Plan a hamper on WhatsApp", href: waLink(GIFT_TEXT), external: true },
    tone: "dark",
    layout: "prints",
    photo: { src: "/images/hampers/wooden-tray.webp", w: 1075, h: 1463, alt: "A wooden gift tray with candles and a red rose, tied with ribbon" },
    second: {
      src: "/images/hampers/navy-box-rose-candle.webp",
      w: 1080,
      h: 1350,
      alt: "A gift box with Scarlet and Midnight Saffron, soap and candles",
      crop: { ratio: 1080 / 900, focus: "50% 100%" },
    },
    colors: {
      ground:
        "radial-gradient(70% 90% at 72% 46%, #f6ecdf 0%, rgb(246 236 223 / 0) 72%), linear-gradient(90deg, #efe2d1 0%, #eadac7 100%)",
      solid: "#ecdecc",
      ink: "#2a1b14",
      soft: "rgb(42 27 20 / 0.76)",
      accent: "#6c2130",
    },
  });

  return scenes;
}
