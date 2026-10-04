import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Personal surfaces — nothing here is worth indexing.
      disallow: ["/profile", "/post/", "/u/"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
