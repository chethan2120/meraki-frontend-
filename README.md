# Meraki Blends storefront

The online store front end for Meraki Blends. It uses Next.js 15 (App Router), React 19, Tailwind CSS 4, Motion and Lenis for smooth scrolling.

```
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Where things are

| Path | What it holds |
|---|---|
| `src/lib/data/products.ts` | Sample catalogue: the 55 live products from the brief. Field names match the Supabase `products` table. |
| `src/lib/data/site.ts` | Business facts, shipping settings, coupons, the admin's hero slides (not shown at present, see below), category tiles, homepage media |
| `src/lib/data/hero.ts` | The home page's five campaign scenes (OSM, Midnight Saffron, Scarlet, RYDR, gift hampers). Their words, notes and prices come from the catalogue; their colours and photo crops are set here. Its `TODO(supabase)` note lists the admin fields needed to edit them from Supabase instead of the pictures with printed words in `homepage_hero_slides`. |
| `src/lib/assistant/` | The chat assistant: its fixed wording (`facts.ts`, from the brief), catalogue lookups, the scripted replies and the optional AI prompt |
| `src/app/api/assistant/route.ts` | The optional AI answers for the chat (off unless configured, see below) |
| `src/lib/api.ts` | The single data doorway. Each function is a stub marked `TODO(supabase)` |
| `src/lib/catalog.ts` | Filters, sorting, search, shop titles and intros, URL parameters |
| `src/lib/store.tsx` | Browser state: session, wishlist, toasts, the open panels (search, chat, menu, checkout) |
| `src/components/layout/` | Announcement bar, header and mega menu, phone menu, search, chat assistant, footer |
| `src/components/art/` | Drawn placeholders shown until photos exist (see `design/IMAGES.md`) |
| `src/app/**` | One folder per page |

## Connecting the backend

Replace each `TODO(supabase)` body in `src/lib/api.ts` with the matching query or server function. The return types match `src/lib/types.ts`, which mirrors part 5 of the brief, so no component needs to change.

These are simulated in the browser until then:

- **Sign in and sign up:** any 6-digit code verifies.
- **Checkout:** "Pay with Razorpay" records the order as paid without opening Razorpay, and no order reaches the store.
- **Enquiries and the contact form:** saved to the browser's localStorage only.
- **Orders and wishlist:** kept per account in localStorage.

**This is the one thing that blocks a real launch.** While `BACKEND_LIVE` in `src/lib/api.ts` is `false`, checkout, the contact form and the sign-in pages each show a "Preview" note saying nothing is sent, with a link to order or ask on WhatsApp instead. Set it to `true` once `createOrder`, `submitEnquiry` and the sign-in functions call Supabase and Razorpay: the notes then disappear.

## Deploying (Vercel)

The site deploys to Vercel as a standard Next.js project: no build settings to change. `npm run build` first runs `scripts/scan-images.mjs` (see Pictures below).

Settings (Project → Settings → Environment Variables, then redeploy):

- `NEXT_PUBLIC_ADMIN_URL` (optional): the address of the separate admin app. The sign-in page shows a "Store admin" link to it only when it is set.
- The chat's optional AI settings, below.
- Later, the Supabase and Razorpay keys. Only public keys may have a `NEXT_PUBLIC_` prefix; secret keys stay server-only.

Search engines:

- `src/app/robots.ts` and `src/app/sitemap.ts` serve `/robots.txt` and `/sitemap.xml` for the address in `business.url` (`src/lib/data/site.ts`, now `https://merakiblends.com`). Change it there if the store moves.
- Every `*.vercel.app` address answers with `X-Robots-Tag: noindex, nofollow` (`next.config.mjs`), so preview and test deployments never compete with the real domain in search. The real domain is unaffected.

## Pictures

`scripts/scan-images.mjs` lists every picture in `public/` with its width and height in `src/lib/data/available-images.json`. It runs before `dev` and `build`, or with `npm run images`. The site uses the list to skip missing files and to frame pictures by their own shape: product galleries, the Why Meraki craft gallery and the films show whole pictures, so no bottle loses its cap.

Pictures from Supabase are not in that list, so their frames fall back to fixed shapes (square for perfume, 4:5 for minis and hampers). Upload photos in those shapes, with the bottle centred and some space above the cap.

## Soaps and candles (off the website)

The client has taken soaps and candles off the site. Their products are still in the catalogue data, but `LIVE_TYPES` in `src/lib/catalog.ts` lists only perfume and minis, and `getProducts()` returns only those. As a result:

- The shop has no soap or candle filters, and `?type=soaps` or `?type=candles` opens the whole shop.
- `/soaps`, old soap and candle product pages, and `/collections#section-soaps` or `#section-candles` redirect to `/shop`.
- The menu, footer, home category tiles, collections cards and search suggestions leave them out.
- The home page's soap and candle section is hidden, and the sections after it are renumbered.
- The chat and its optional AI prompt only know the perfumes and minis.

To bring them back, add `"soaps"` and `"candles"` to `LIVE_TYPES`. Everything above follows from that list. Also restore the wording edited when they were removed, which no longer names soap and candles: the site title and description (`layout.tsx`, `page.tsx`), Why Meraki's intro and description, the story page, the store page's intro, the home story text, the footer line, the privacy policy's first paragraph, and the hero's hidden heading. The gift hamper copy still says hampers hold handmade soap and candles, as the hamper photos show.

## Chat assistant

The chat is scripted: it answers from the catalogue and the wording in the brief, and sends anything it can't answer to WhatsApp. It never makes up prices, delivery dates, stock or order status.

AI answers are optional. To switch them on, set these on the server (copy `.env.example` to `.env.local`, or add them in the host's settings):

- `ASSISTANT_AI_ENABLED=true`
- `ANTHROPIC_API_KEY`: a Claude API key. It is read on the server only; never give it a `NEXT_PUBLIC_` prefix.
- `ASSISTANT_AI_MODEL` (optional): defaults to `claude-opus-5-5`. A smaller model costs less per answer.

Only typed questions the script can't answer go to the model, which sees just the catalogue and the shop's policies. Its replies are labelled "AI answer", and the chat's header then says some replies are written by AI. If the model declines a question, the API retries it on Anthropic's recommended fallback model; to turn that off, remove `fallbacks` and `betas` in `route.ts`. Requests are limited to 8 a minute and 40 an hour per visitor, and 120 a minute in all. The counts are kept in memory, so on a host that runs several server instances each instance counts separately; use a shared store such as Redis there.

## Before launch: facts to confirm with the client

Brief part 6 lists these:

- **Phone numbers:** policy pages give +91 98229 15750; the rest of the site uses +91 99604 95039.
- **Hours:** policy pages give support hours of 10 AM to 6 PM; the store hours are 10 am to 8 pm.
- **Page descriptions:** some make claims the site doesn't support ("free delivery", "stores across India", "franchise", "organic soaps", "wellness products"). Each one is marked in the code with `// Part 6: claim to confirm with client`.
- **Product data:** DVYN's notes are mood words, ROYALE has no notes, the Pack of 6 description says "Four", the Soap Pack of 4 price matches a single bar, and four candles show a weight of 1 g. The site hides the 1 g weights.
- **Gift hampers:** with soaps and candles off the website, confirm whether hampers still include them. The hamper copy and photos say they do.
- **Store admin:** `/admin` is not part of this site. Set `NEXT_PUBLIC_ADMIN_URL` when the admin app has an address.
- **Single mini:** the "Meraki Perfume Mini" (₹120) has no choice of scent, but its first photo shows the VOYAGE mini. Confirm which scent a buyer receives, or whether the product needs a scent option.
- **Photography:** the product photos are 1080 px wide, which looks soft on large and high-density screens, most of all in the home page's campaign. Photos of 2000 px or more would make them sharp.

## Addresses

The menu uses `/why-miraki` (spelled as on the live site). These redirects are in `next.config.mjs`: `/minis`, `/hampers`, `/gift-hampers`, `/heritage`, `/shop/category/minis` and `/collections?collection=men|women`. The old `/collections#section-…` links are redirected in the browser, and the old `?line=` shop parameter still works.
