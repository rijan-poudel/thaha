import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyFlow } from "@/components/verify/verify-flow";

export const metadata: Metadata = {
  title: "get verified",
  description:
    "One student ID, checked entirely on your device, burned on read. No upload, no storage, no account — then the wall is yours.",
  alternates: { canonical: "/verify" },
};

export default function VerifyPage() {
  return (
    <div className="mx-auto max-w-[1140px] px-4 py-12 sm:px-6">
      <h1 className="display display-1">Prove you&apos;re real.</h1>
      <p className="meta mt-2 max-w-[36rem]">
        Bots don&apos;t carry student cards. About 40 seconds, stores nothing, and the photo
        never leaves your device.
      </p>

      <div className="mt-9">
        <Suspense fallback={<p className="meta">Loading the scanner…</p>}>
          <VerifyFlow />
        </Suspense>
      </div>
    </div>
  );
}
