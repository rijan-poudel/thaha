import type { Metadata } from "next";
import { ExploreScreen } from "@/components/social/screens";

export const metadata: Metadata = {
  title: "Explore",
};

export default function ExplorePage() {
  return <ExploreScreen />;
}
