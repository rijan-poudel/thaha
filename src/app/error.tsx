"use client";

import { useEffect } from "react";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error("[thaha]", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-[720px] flex-col items-start px-4 py-24 sm:px-6">
      <h1 className="display display-hero">Jam.</h1>
      <p className="display display-2 mt-4">The copier jammed.</p>
      <p className="meta mt-2 max-w-[30rem]">
        Something broke while loading this page. Nothing you did, nothing you need to confess.
      </p>
      <button type="button" onClick={retry} className="btn btn-primary mt-8">
        Try again
      </button>
    </div>
  );
}
