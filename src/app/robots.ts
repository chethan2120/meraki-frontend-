import type { MetadataRoute } from "next";
import { business } from "@/lib/data/site";

/** Search engines may read every page except the account area, the admin portal and the site's server routes. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/account", "/admin", "/api/"] }],
    sitemap: `${business.url}/sitemap.xml`,
  };
}
