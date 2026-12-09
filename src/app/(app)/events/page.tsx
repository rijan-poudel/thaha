import type { Metadata } from "next";
import { EventsFeed } from "@/components/social/screens";
import { EVENTS } from "@/lib/social/data";

export const metadata: Metadata = {
  title: "Events",
};

export default function EventsPage() {
  return <EventsFeed events={EVENTS} />;
}
