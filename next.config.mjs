

/** @type {import("next").NextConfig} */
const nextConfig = {
  // A second build folder can be named for a side-by-side preview; the default stays ".next".
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    // WebP only: the photos are already WebP, and AVIF encoding made first loads slow.
    formats: ["image/webp"],
    // Every quality the components ask for (required from Next.js 16; any other value is rounded to the nearest).
    qualities: [50, 75, 80, 82, 84, 90],
    // Supabase storage ("product-images" bucket) will be added here when the backend is connected.
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }],
  },
  async headers() {
    return [
      {
        // The vercel.app address is for checking the site before it moves to merakiblends.com:
        // search engines are asked to leave it out, so it never competes with the real address.
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/minis", destination: "/shop?type=minis", permanent: true },
      { source: "/hampers", destination: "/shop#hampers", permanent: true },
      { source: "/gift-hampers", destination: "/shop#hampers", permanent: true },
      { source: "/heritage", destination: "/", permanent: true },
      { source: "/shop/category/minis", destination: "/shop?type=minis", permanent: true },
      {
        source: "/collections",
        has: [{ type: "query", key: "collection", value: "(?<c>men|women)" }],
        destination: "/shop?collection=:c",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
