import type { CategoryTile, Coupon, HeroSlide, HomepageMedia, PageHeroSlide, PageKey, ShippingSettings } from "../types";

/** Fixed business facts (brief, part 1). */
export const business = {
  name: "Meraki Blends",
  tagline: "Crafted with soul",
  /** The live address: links in shared previews, the sitemap and robots.txt point here. */
  url: "https://merakiblends.com",
  address: "76 Hill Road, Ramnagar, Above Axis Bank, Nagpur, Maharashtra 440010",
  addressLines: ["76 Hill Road, Ramnagar", "Above Axis Bank", "Nagpur, Maharashtra 440010"],
  mapUrl: "https://www.google.com/maps?q=21.1445236,79.0563278",
  mapEmbed: "https://www.google.com/maps?q=21.1445236,79.0563278&z=16&output=embed",
  hours: "Monday to Saturday, 10 am to 8 pm",
  phone: "+91 99604 95039",
  phoneHref: "tel:+919960495039",
  whatsapp: "919960495039",
  email: "info@merakiblends.com",
  instagram: "https://share.google/EVV5DNAGNwotN56mA",
  linkedin: "https://www.linkedin.com/in/ritika-agrawal-56185715",
  founder: "Ritika Agrawal",
  /** The footer's credit line: the studio's name links to its website. */
  credit: { text: "Designed and maintained by", name: "WebNxt", href: "https://webnxt.co" },
};

export const waLink = (text?: string) =>
  `https://wa.me/${business.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/* ---------- Admin-managed settings (sample values = today's live settings) ---------- */

export const shippingSettings: ShippingSettings = {
  shipping_enabled: true,
  shipping_fee: 80,
  cod_enabled: true,
  cod_limit: 3000,
  cod_requires_confirmation: false,
};

export const coupons: Coupon[] = [{ code: "MERAKI20", percent_off: 20, is_active: true }];

export const heroSlides: HeroSlide[] = [
  {
    name: "midnight-saffron",
    alt: "Midnight Saffron. A mysterious blend of warm saffron, rich spices, and deep woody notes crafted for unforgettable evenings. Midnight Saffron leaves a bold yet elegant trail that lingers long after sunset.",
  },
  {
    name: "osm",
    alt: "OSM. A refined fusion of smoky oud, warm amber, and delicate florals that embodies timeless luxury. OSM is crafted for elegant evenings, leaving behind a sensual and unforgettable impression.",
  },
  { name: "scarlet", alt: "Scarlet. Top: pear. Heart: jasmine. Base: vanilla." },
  {
    name: "rydr",
    alt: "RYDR. A vibrant burst of crisp citrus, fresh woods, and clean musky notes designed for the modern explorer. RYDR delivers an energetic freshness that keeps you confident from sunrise to sunset.",
  },
].map((s, i) => ({
  id: `hero-${i + 1}`,
  image_url: `/images/hero/${s.name}-desktop.webp`,
  image_url_tablet: `/images/hero/${s.name}-tablet.webp`,
  image_url_mobile: `/images/hero/${s.name}-mobile.webp`,
  alt: s.alt,
  href: "/shop?type=perfume",
  sort_order: i + 1,
  is_active: true,
}));

/**
 * Tile images. The live admin tiles for Men, Women, Gift Hampers and Candles are 232 × 174 px,
 * too small for this layout, so the sample data uses product and campaign photos instead.
 * Gift hampers, soaps and candles are off the website (December 2026): the hamper tile gave its
 * place to "All perfumes", and the soap and candle tiles hide while their lines are off (LIVE_TYPES).
 */
export const categoryTiles: CategoryTile[] = [
  { id: "tile-men", slug: "men", label: "Men", image_url: "/images/editorial/rydr.webp", href: "/shop?collection=men", kind: "shop_filter", sort_order: 0, is_active: true, empty_message: null },
  { id: "tile-women", slug: "women", label: "Women", image_url: "/images/products/bold-femininity-0.webp", href: "/shop?collection=women", kind: "shop_filter", sort_order: 1, is_active: true, empty_message: null },
  { id: "tile-perfumes", slug: "perfumes", label: "All perfumes", image_url: "/images/editorial/osm.webp", href: "/shop?type=perfume", kind: "shop_filter", sort_order: 2, is_active: true, empty_message: null },
  { id: "tile-soaps", slug: "soaps", label: "Soaps", image_url: "/images/tiles/soaps.webp", href: "/shop?type=soaps", kind: "shop_filter", sort_order: 3, is_active: true, empty_message: null },
  { id: "tile-candles", slug: "candles", label: "Candles", image_url: "/images/products/flower-bouquet-candle-2.webp", href: "/shop?type=candles", kind: "shop_filter", sort_order: 4, is_active: true, empty_message: null },
  { id: "tile-minis", slug: "minis", label: "Minis", image_url: "/images/products/meraki-perfume-minis-pack-of-12-0.webp", href: "/shop?type=minis", kind: "shop_filter", sort_order: 5, is_active: true, empty_message: null },
  { id: "tile-designer", slug: "designer", label: "Designer", image_url: "/images/campaign/osm-square.webp", href: "/shop/category/designer", kind: "product_list", sort_order: 6, is_active: false, empty_message: null },
];

/**
 * Homepage media (admin). The three films match the live slots, which all use the OSM film today.
 * The live offer images are not connected: they carry claims the brief asks us not to make
 * ("India's leading online perfume store", "Easy exchange & return", "20% off").
 */
export const homepageMedia: HomepageMedia = {
  offer_top: null, // section hidden while empty
  offer_category: null,
  offer_mid: null,
  story_video: "/videos/film-osm.mp4",
  why_meraki_video: "/videos/film-osm.mp4",
  locations_video: "/videos/film-osm.mp4",
};

/** Poster frame for a film: the .webp beside a local .mp4. */
export const posterFor = (video: string | null, fallback = "/videos/film-osm.webp") =>
  video && video.startsWith("/videos/") ? video.replace(/\.mp4$/, ".webp") : fallback;

/** Reels shown on Why Meraki ("See the bottles up close"). `slug` links the reel to its product (price and size come from it). */
export const reels: { id: string; label: string; slug: string | null; href: string; video: string; poster: string; sound: boolean }[] = [
  { id: "reel-rydr", label: "RYDR", slug: "built-for-the-journey", href: "/product/built-for-the-journey", video: "/videos/reel-rydr.mp4", poster: "/videos/reel-rydr.webp", sound: false },
  { id: "reel-desire", label: "DESIRE", slug: "effortless-elegance", href: "/product/effortless-elegance", video: "/videos/reel-desire.mp4", poster: "/videos/reel-desire.webp", sound: true },
  { id: "reel-film", label: "A Meraki Blends film", slug: null, href: "/story", video: "/videos/reel-film.mp4", poster: "/videos/reel-film.webp", sound: true },
];

/*
 * Gift hampers are off the website (December 2026). Their sections, photos and copy are in the
 * repository's first commit if they come back; the photos are still in /public/images/hampers.
 */

/* ---------- Bulk orders for companies (December 2026) ---------- */

export const bulk = {
  /** The WhatsApp message a bulk enquiry starts with. */
  waText: "Hello Meraki Blends, I would like to place a bulk order for my company.",
  /** What companies order for. Uses, not offers: no prices, discounts or minimums are promised. */
  uses: ["Gifts for clients", "Gifts for your team", "Events and launches", "Diwali and festive gifting"],
  /** The photo: six minis lined up on stone. */
  image: "/images/products/meraki-perfume-minis-pack-of-6-1.webp",
  imageAlt: "Six Meraki Blends minis lined up on stone plinths: OSM, Savage, DVYN, Bliss, Intenza and Royale",
};

/** The perfume oils: the client's claim (December 2026). Shown in the bar above the header, in "Made to last", the FAQ and the chat. */
export const lasting = { hours: 36 };

/* ---------- Page heroes (admin: one or more images per inner page) ---------- */

const ph = (name: string, alt: string): PageHeroSlide => ({
  image_url: `/images/page-hero/${name}-wide.webp`,
  image_url_tablet: `/images/page-hero/${name}-mid.webp`,
  image_url_mobile: `/images/page-hero/${name}-mid.webp`,
  alt,
});
const MS = ph("midnight-saffron", "Midnight Saffron on driftwood under a night sky");
const SC = ph("scarlet", "Scarlet on a stone plinth among white flowers and clouds");
const OS = ph("osm", "OSM standing in still water at sunset");

/** Same order as the live page_hero_slides rows; pages without their own rows use "default". */
export const pageHeroes: Record<PageKey, PageHeroSlide[]> = {
  default: [MS, SC, OS],
  collections: [MS, SC, OS],
  story: [MS, SC, OS],
  why: [OS, MS, SC],
  soaps: [SC, OS, MS],
  locations: [OS, SC, MS],
  contact: [MS, OS, SC],
};
