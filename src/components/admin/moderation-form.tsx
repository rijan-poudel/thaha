"use client";

import { useActionState } from "react";
import { moderateReviewAction, type ModerationFormState } from "@/app/admin/actions";

const initial: ModerationFormState = { error: null };

export function ModerationForm({ reviewId }: { reviewId: string }) {
  const [state, formAction, pending] = useActionState(moderateReviewAction, initial);

  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-center gap-2">
      <input type="hidden" name="reviewId" value={reviewId} />
      <input
        name="note"
        placeholder="operator note (optional)"
        className="w-full max-w-xs rounded-sm border border-line bg-surface px-3 py-1.5 font-mono text-[0.62rem] outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-2 dark:text-cream lg:w-72"
      />
      <button
        type="submit"
        name="action"
        value="approve"
        disabled={pending}
        className="rounded-pill border border-good/40 bg-good/10 px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-good hover:bg-good/20 disabled:opacity-40"
      >
        Publish
      </button>
      <button
        type="submit"
        name="action"
        value="reject"
        disabled={pending}
        className="rounded-pill border border-bad/40 px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-bad hover:bg-bad/10 disabled:opacity-40"
      >
        Reject
      </button>
      <button
        type="submit"
        name="action"
        value="hide"
        disabled={pending}
        className="rounded-pill border border-line px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-mut hover:border-ink hover:text-ink dark:border-white/15 dark:hover:text-cream disabled:opacity-40"
      >
        Hide
      </button>
      {state.error && <span className="text-xs text-bad">{state.error}</span>}
    </form>
  );
}