import type { Metadata } from "next";
import { ActivityScreen } from "@/components/social/panels";

export const metadata: Metadata = {
  title: "Activity",
  robots: { index: false },
};

export default function NotificationsPage() {
  return <ActivityScreen />;
}
