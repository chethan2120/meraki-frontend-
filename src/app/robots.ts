import type { MetadataRoute } from "next";
import { business } from "@/lib/data/site";

/** Search engines may read every page except the account area and the chat's server route. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/account", "/api/"] }],
    sitemap: `${business.url}/sitemap.xml`,
  };
}
