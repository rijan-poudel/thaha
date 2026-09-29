"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global-error]", error.digest ?? "no digest");
  }, [error]);

  return (
    <html lang="en">
      <body className="grain flex min-h-screen flex-col items-center justify-center bg-paper px-4 text-ink dark:bg-night dark:text-cream">
        <div className="w-full max-w-md border border-line bg-surface p-8 dark:border-white/12 dark:bg-night-2">
          <p className="microlabel text-signal">✳ thaha · boiler room fault</p>
          <h1 className="display-3 mt-4">The ledger fell over</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            Something broke rendering this page — it&apos;s logged with a digest
            (<span className="font-mono text-[0.7rem]">{error.digest ?? error.message}</span>)
            and shouldn&apos;t happen twice.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-8 rounded-pill bg-ink px-4 py-2 text-sm font-semibold text-paper transition-opacity hover:opacity-85 dark:bg-cream dark:text-night"
          >
            try again
          </button>
        </div>
      </body>
    </html>
  );
}