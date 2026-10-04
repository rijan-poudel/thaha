import { HomeFeed } from "@/components/social/feed";
import { COLLEGES } from "@/lib/social/data";

/**
 * Home — the product's center of gravity: one continuous stream of
 * reviews and advice in the anchor panel, more panels pinning to its
 * right. The shell (sidebar, panels, composer) belongs to the layout.
 */
export default function HomePage() {
  return <HomeFeed colleges={COLLEGES} />;
}
