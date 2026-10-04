import type { MetadataRoute } from "next";
import { COLLEGES } from "@/lib/social/data";
import { siteUrl } from "@/lib/site";

const staticRoutes = [
  { path: "/", priority: 1, changeFrequency: "hourly" as const },
  { path: "/explore", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/colleges", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/events", priority: 0.7, changeFrequency: "daily" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();

  const statics: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const colleges: MetadataRoute.Sitemap = COLLEGES.map((c) => ({
    url: `${base}/college/${c.slug}`,
    lastModified: now,
    changeFrequency: "hourly" as const,
    priority: 0.9,
  }));

  return [...statics, ...colleges];
}
