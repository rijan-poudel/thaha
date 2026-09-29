import type { MetadataRoute } from "next";
import { COLLEGES } from "@/lib/data/colleges";
import { PROGRAMS } from "@/lib/data/programs";
import { UNIVERSITIES } from "@/lib/data/universities";
import { siteUrl } from "@/lib/site";

// Indexable top-level pages only — search, compare, contribute, profile and the
// auth screens are utility/authed surfaces (see robots.ts), and /admin is
// env-gated. `/ask` stays out on purpose: its own metadata is `index: false`
// because it is a query surface whose value depends on the query string, so
// listing it in the sitemap would invite indexation of empty result pages.
// Legal pages (/privacy, /terms) are also `index: false`.
const staticRoutes = [
  { path: "/", priority: 1, changeFrequency: "weekly" as const },
  { path: "/explore", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/discussions", priority: 0.7, changeFrequency: "daily" as const },
  { path: "/how-it-works", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/moderation", priority: 0.4, changeFrequency: "monthly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();

  const colleges: MetadataRoute.Sitemap = COLLEGES.flatMap((c) => [
    { url: `${base}/college/${c.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/college/${c.slug}/reviews`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/college/${c.slug}/discussions`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/college/${c.slug}/timeline`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ]);

  const programs: MetadataRoute.Sitemap = PROGRAMS.map((p) => ({
    url: `${base}/program/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const universities: MetadataRoute.Sitemap = UNIVERSITIES.map((u) => ({
    url: `${base}/university/${u.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const statics: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  return [...statics, ...colleges, ...programs, ...universities];
}
