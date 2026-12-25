// Builds design/image-manifest.json: every generated stand-in image, grouped for parallel Codex runs.
import { writeFileSync } from "node:fs";

const STYLE =
  "Premium editorial still-life photography for a luxury Indian perfume house. Light, airy palette: warm ivory, champagne, soft blush and pale sand, with delicate gold accents. Soft diffused natural daylight, gentle long shadows, cream travertine stone and ivory linen surfaces. Shallow depth of field, crisp detail, photorealistic, calm and minimal composition with generous negative space. Absolutely no text, letters, numbers, logos or watermarks anywhere in the image.";

const BOTTLE = (liquid, bow) =>
  `a single 50 ml square-shouldered clear glass eau de parfum bottle filled with ${liquid} perfume, with a blank cream label carrying fine vertical gold pinstripes (no lettering), a ribbed polished gold cap, and a small satin bow in ${bow} tied at the neck`;

const P = "1024x1536", L = "1536x1024", S = "1024x1024";
const items = [];
const add = (group, file, size, subject) => items.push({ group, file, size, prompt: `${subject}. ${STYLE}` });

// ---------- group 1: hero, tiles, editorial ----------
const hero = [
  ["midnight-saffron", BOTTLE("deep saffron-amber", "plum purple"), "saffron threads spilling from a small brass dish, a few dark red rose petals and fresh raspberries"],
  ["osm", BOTTLE("rich amber", "black"), "cinnamon sticks, dried rose buds and a few dark agarwood chips"],
  ["scarlet", BOTTLE("rose-gold", "scarlet red"), "a ripe pear, white jasmine flowers and a vanilla pod"],
  ["rydr", BOTTLE("pale citrus-gold", "ocean blue"), "halved bergamot oranges and curls of pale sandalwood"],
];
for (const [k, b, props] of hero) {
  add(1, `hero/${k}-desktop.png`, L, `Wide campaign image: ${b}, standing on the right third of the frame on a travertine plinth, ${props} arranged around it, a broad empty ivory area on the left for headline space`);
  add(1, `hero/${k}-phone.png`, P, `Tall campaign image: ${b}, standing in the lower half of the frame on a travertine plinth, ${props} arranged around it, empty ivory space in the upper third`);
}
add(1, "tiles/men.png", P, `Three men's eau de parfum bottles of the kind described here: ${BOTTLE("amber and smoky gold", "navy, black and ocean blue")}; arranged on dark-veined cream marble with cedar wood, bergamot and black peppercorns`);
add(1, "tiles/women.png", P, `Three women's eau de parfum bottles: ${BOTTLE("rose-gold and soft peach", "blush pink, scarlet and lavender")}; arranged among soft pink peonies and jasmine on ivory linen`);
add(1, "tiles/hampers.png", P, "An open ivory gift box lined with tissue holding a perfume bottle with a ribbed gold cap, a wrapped handmade soap bar and a small candle, tied with a champagne satin ribbon");
add(1, "tiles/soaps.png", P, "A neat stack of four colourful handmade soap bars (saffron yellow, rose pink, charcoal, lavender) on a travertine soap dish with a sprig of lavender and dried rose petals");
add(1, "tiles/candles.png", P, "A lit scented candle in a ribbed glass jar beside a small brass urli bowl with a floating lotus candle and a few marigold petals, warm glow");
add(1, "tiles/minis.png", P, "Six small 10 ml eau de parfum mini bottles with gold caps lined up in a cream gift box with fine gold pinstripes");
add(1, "editorial/atelier.png", L, "An artisan perfumer's workbench: a woman's hands (face not shown) measuring perfume with a glass pipette into a small bottle, amber glass vials, paper blotter strips, dried flowers, brass tray");
add(1, "editorial/ingredients.png", L, "Raw perfumery ingredients laid out from above on travertine: agarwood chips, damask rose petals, frankincense resin tears, saffron threads, halved citrus, vanilla pods, sandalwood shavings");
add(1, "editorial/women-craft.png", L, "Several women's hands (faces not shown) working together at a long wooden table wrapping handmade soaps in paper and tying ribbons, warm daylight from a window");
add(1, "editorial/store.png", L, "A bright, intimate boutique interior with ivory walls, warm oak shelves holding perfume bottles with gold caps, handmade soaps and candles, a marble counter with a brass tray of testers, sunlight");
add(1, "editorial/soaps-hero.png", L, "A row of handmade soap bars in soft natural colours on travertine, water droplets, a linen towel, sprigs of lavender and a few saffron threads");
add(1, "editorial/candles-hero.png", L, "Several lit scented candles in glass jars, a ceramic boat candle and earthen diyas on an ivory linen table, warm golden evening glow, soft bokeh");

// ---------- group 2: hampers, families, perfumes ----------
add(2, "hampers/meraki-box.png", P, "A cream gift box with a gold-pinstriped lid set aside, holding a perfume bottle with a ribbed gold cap, two handmade soap bars and two small candles nestled in shredded tissue");
add(2, "hampers/wooden-tray.png", P, "A wooden gift tray holding several small scented candles, a handmade soap bar and a single long-stemmed red rose, wrapped in clear film with a satin bow");
add(2, "hampers/duo-box.png", P, "A gift box with two eau de parfum bottles (one with a scarlet bow, one with a plum bow), a heart-shaped handmade soap and a small rose-shaped candle in crinkle paper");
add(2, "hampers/duo-card.png", P, "A gift box with two eau de parfum bottles (one with a black bow, one with a royal blue bow) and a small blank folded greeting card, champagne ribbon");
add(2, "hampers/navy-case.png", P, "An open navy-blue gift case with a cream satin interior holding a perfume bottle with a ribbed gold cap, handmade soaps and candles");
const fam = {
  floral: "Soft pink peonies, damask rose petals, white jasmine and an orchid bloom",
  "fresh-citrus": "Halved grapefruit, bergamot and lime with neroli blossoms and mint leaves",
  gourmand: "Vanilla pods, a drizzle of caramel, roasted chestnuts and cardamom pods",
  "oud-amber": "Dark agarwood chips, amber resin pieces and dried rose in a brass dish",
  "spicy-resinous": "Saffron threads, black peppercorns, frankincense tears and cedar shavings",
};
for (const [k, s] of Object.entries(fam)) add(2, `families/${k}.png`, P, `${s}, arranged as an elegant still life`);
const perfumes = {
  dvyn: ["pale peach", "coral", "fresh peach slices and small white blossoms in bright summer light"],
  intenza: ["soft amber", "lavender", "lavender sprigs and a white orchid"],
  royale: ["rosy gold", "royal blue", "pink peony petals and a small gold tray"],
  velvett: ["warm caramel", "burgundy velvet", "roasted chestnuts, green cardamom pods and clary sage"],
  bliss: ["pale honey", "blush pink", "vanilla pods, jasmine flowers and a small dish of caramel"],
  scarlet: ["rose-gold", "scarlet red", "a ripe pear, jasmine flowers and red rose petals"],
  rydr: ["pale citrus-gold", "ocean blue", "halved bergamot oranges and sandalwood shavings"],
  voyage: ["pale green-gold", "teal", "lime wedges, a white flower and pale driftwood"],
  osm: ["rich amber", "black", "cinnamon sticks, dried rose buds and dark agarwood chips"],
  desire: ["pale gold", "ivory white", "halved pink grapefruit and neroli blossoms"],
  savage: ["smoky clear grey", "navy", "black peppercorns, bergamot and cedar wood blocks"],
  "midnight-saffron": ["deep saffron-amber", "plum purple", "saffron threads, a red rose and raspberries"],
};
for (const [k, [liq, bow, props]] of Object.entries(perfumes))
  add(2, `products/${k}.png`, P, `Product photograph: ${BOTTLE(liq, bow)}, centred on a travertine block, with ${props} placed sparingly around the base`);

// ---------- group 3: minis, soaps ----------
const mini = "10 ml eau de parfum mini bottles with ribbed gold caps and blank cream pinstriped labels";
add(3, "products/minis-pack-4.png", P, `Exactly four ${mini} standing in a slim cream gift box with a gold-pinstriped lid`);
add(3, "products/minis-pack-6.png", P, `Exactly six ${mini} standing in two rows in a cream gift box with a gold-pinstriped lid`);
add(3, "products/minis-pack-12.png", P, `Exactly twelve ${mini} arranged in three rows of four in a cream gift box with a gold-pinstriped lid`);
add(3, "products/mini-single.png", P, `Exactly one ${mini.replace("bottles", "bottle")} standing on a small travertine block`);
const soap = (s) => `Product photograph of a single 100 g rectangular handmade soap bar: ${s}, on a cream travertine surface`;
const soaps = {
  "tan-zero": "golden turmeric-yellow bar flecked with saffron threads, with a cut aloe vera leaf beside it",
  "violet-calm": "pale lavender bar with dried lavender buds on top, lavender sprigs beside it",
  "swarna-bar": "rich golden bar with shimmering gold flecks, beside sandalwood sticks and saffron threads",
  "kesar-glow": "creamy saffron-tinted milk bar, beside a small brass bowl of milk and saffron threads",
  "ubtan-bar": "earthy yellow bar with visible herb flecks, beside a small bowl of gram flour and turmeric",
  "rose-royale": "soft pink bar with embedded rose petals, beside fresh pink rose petals",
  "melon-x": "layered watermelon-pink and green bar, beside a fresh watermelon wedge",
  "marine-cool": "translucent aqua-blue bar, beside coarse sea salt and mint leaves",
  "blush-bar": "soft blush pink bar topped with tiny dried flower petals",
  "skin-detox": "charcoal-grey bar with a swirl of pale clay, beside a dish of grey clay powder",
  "black-elixir": "deep black activated charcoal bar, beside tea tree leaves",
  "mocha-roast": "coffee-brown bar speckled with coffee grounds, beside coffee beans and cocoa nibs",
  "alsi-bar": "warm beige bar dotted with flax seeds, beside a small bowl of flax seeds and rice",
  "loofa-orange": "bright orange bar with an embedded slice of natural loofah, beside dried orange peel",
  "teddy-bear-baby-soap": "exactly one soft cream teddy-bear shaped baby soap, beside a halved coconut and a dab of shea butter",
  "mud-mulethi": "earthy terracotta multani mitti bar, beside mulethi root sticks, rose petals and sandalwood powder",
};
for (const [k, s] of Object.entries(soaps)) add(3, `products/${k}.png`, P, soap(s));
add(3, "products/soap-pack-4.png", P, "Product photograph of exactly four assorted handmade soap bars (saffron yellow, rose pink, charcoal and lavender) stacked and tied with jute twine, on a cream travertine surface");

// ---------- group 4: candles ----------
const candle = (s) => `Product photograph: ${s}, on an ivory linen and travertine surface, the candle softly lit with a small warm flame where it has a wick`;
const candles = {
  "lotus-serenity": "one small white ceramic boat-shaped candle vessel filled with blush wax, a pink lotus flower beside it",
  "lotus-lagoon": "one small pale-blue ceramic boat-shaped candle vessel filled with ivory wax, a water lily beside it",
  "ocean-whisper": "one small sea-blue ceramic boat-shaped candle vessel filled with white wax, small seashells beside it",
  "blush-elegance": "one small blush-pink ceramic boat-shaped candle vessel filled with pink wax, a Bulgarian rose beside it",
  "lavender-dream": "one small lavender ceramic boat-shaped candle vessel filled with lilac wax, lavender sprigs beside it",
  "single-daizy-bouquet": "exactly one single daisy-shaped wax flower candle on a stem, wrapped in a cone of kraft paper with a ribbon",
  "daizy-bouquet-pack-3": "exactly three daisy-shaped wax flower candles on stems, gathered as a small bouquet in kraft paper with a ribbon",
  "heart-diya-pack-2": "exactly two heart-shaped decorative diya candles in blush wax, side by side",
  "heart-diya-pack-4": "exactly four heart-shaped decorative diya candles in blush and ivory wax, arranged in a row",
  "tea-light-set-10": "exactly ten white tea light candles in silver cups, arranged in two neat rows of five",
  "daisy-floaters": "white daisy-shaped floating candles drifting on water in a shallow glass bowl",
  "tin-jar-candles": "exactly one scented candle in a small brushed champagne-gold tin with its lid leaning beside it",
  "shell-candle-pack-2": "exactly two scallop-seashell candles filled with ivory wax",
  "shell-candle": "exactly one scallop-seashell candle filled with ivory wax",
  "earthen-diya-set-6": "exactly six handcrafted earthen clay diyas filled with saffron-coloured wax, arranged in a gentle arc with marigold petals",
  "glass-jar-candle": "exactly one scented candle in a heavy amber glass jar with a gold lid beside it",
  "coconut-shell-candle": "exactly one candle poured into half a polished coconut shell, a tiare flower beside it",
  "urli-35": "exactly one small 3.5 inch handcrafted urli bowl candle in ivory ceramic with a lotus-shaped wax centre",
  "urli-45": "exactly one medium 4.5 inch handcrafted urli bowl candle in ivory ceramic with a lotus-shaped wax centre and a gold rim",
  "urli-55": "exactly one larger 5.5 inch handcrafted urli bowl candle in ivory ceramic with a lotus-shaped wax centre, gold rim and scattered petals",
  "flower-bouquet-candle": "a luxury bouquet of peony and rose shaped wax flower candles in blush and ivory, wrapped in cream paper with a satin ribbon",
  "urli-round-candle": "exactly one round handcrafted brass-rimmed urli candle with white lotus wax flowers floating inside",
};
for (const [k, s] of Object.entries(candles)) add(4, `products/${k}.png`, P, candle(s));

writeFileSync(new URL("./image-manifest.json", import.meta.url), JSON.stringify({ style: STYLE, outDir: "public/images", items }, null, 2));
const counts = items.reduce((a, i) => ((a[i.group] = (a[i.group] || 0) + 1), a), {});
console.log(items.length, counts);
