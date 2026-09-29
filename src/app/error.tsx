"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the digest, never `error.message` — a server-rendered error can carry
    // internals (query text, table names) in the message, and this is client
    // code. The digest is the only handle the browser legitimately gets.
    console.error("[route-error]", error.digest ?? "no digest");
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-2xl grow flex-col justify-center px-4 py-24 sm:px-6">
      <div className="rounded-[24px] border border-mist-green bg-bone-white p-8 sm:p-12 dark:border-onyx-olive dark:bg-night-2">
        <p className="microlabel text-electric-sprout">* thaha · unexpected fault</p>
        <h1 className="display-3 mt-4">
          That render went <span className="text-electric-sprout">sideways</span>
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/75 dark:text-cream/80">
          We don&apos;t show a blank page when something hiccups — the error is
          logged server-side, and this view gives you a way back in.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-[28px] inline-flex items-center gap-2 bg-electric-sprout px-4 py-2 text-sm font-medium text-onyx-olive transition-opacity hover:opacity-90"
          >
            retry the page
          </button>
          <Link
            href="/"
            className="rounded-pill inline-flex items-center gap-2 border border-line px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink dark:border-white/20 dark:text-cream dark:hover:border-cream"
          >
            go to the front desk →
          </Link>
        </div>
      </div>
    </main>
  );
}