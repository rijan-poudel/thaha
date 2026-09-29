import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Utility / authed / gated surfaces — nothing here is worth indexing,
      // and /admin 404s unless explicitly enabled in dev.
      disallow: [
        "/admin",
        "/compare",
        "/contribute",
        "/profile",
        "/search",
        "/sign-in",
        "/sign-up",
        "/verify",
        "/auth/",
      ],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
