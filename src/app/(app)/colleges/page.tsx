import type { Metadata } from "next";
import { CollegesDirectory } from "@/components/social/screens";
import { COLLEGES } from "@/lib/social/data";

export const metadata: Metadata = {
  title: "Colleges",
};

export default function CollegesPage() {
  return (
    <>
      <p className="pageIntro">
        Join the colleges you attend — their reviews flow into your Following
        feed, and your experience flows back to the juniors.
      </p>
      <CollegesDirectory colleges={COLLEGES} />
    </>
  );
}
