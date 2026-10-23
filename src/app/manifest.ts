import type { MetadataRoute } from "next";

/**
 * Installability basics: the shell is a full-viewport app (no page chrome
 * of its own beyond the panel headers), so standalone display fits. Icons
 * point at the metadata routes in this directory, which share the OG
 * card's pennant glyph.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Campus Nepal",
    short_name: "Campus Nepal",
    description:
      "Reviews and advice from Nepali college students — what to do, what to avoid, and why. The campus is online.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#fafafa",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
