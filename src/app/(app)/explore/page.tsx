import type { Metadata } from "next";
import { ExploreScreen } from "@/components/social/screens";

export const metadata: Metadata = {
  title: "Explore",
  description: "Search colleges, people and reviews across Nepal's campuses.",
};

export default function ExplorePage() {
  return <ExploreScreen />;
}
