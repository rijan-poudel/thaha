import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { COLLEGES } from "@/lib/data/colleges";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes = ["", "/colleges", "/verify", "/manifesto", "/privacy"].map((path) => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: path === "" ? 1 : 0.8,
  }));
  const collegeRoutes = COLLEGES.map((c) => ({
    url: absoluteUrl(`/colleges/${c.slug}`),
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));
  return [...staticRoutes, ...collegeRoutes];
}
