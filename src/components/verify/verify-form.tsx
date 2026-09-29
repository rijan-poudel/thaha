"use client";

import { useActionState } from "react";
import { requestVerificationAction, type VerifyState } from "@/app/verify/actions";
import { Field, AuthNotice, inputCls } from "@/components/auth/auth-shell";
import { PROGRAMS } from "@/lib/data/programs";

const initial: VerifyState = { error: null };

export function VerifyForm() {
  const [state, formAction, pending] = useActionState(requestVerificationAction, initial);

  return (
    <form action={formAction} className="space-y-5">
      <AuthNotice kind="error" text={state.error ?? ""} />

      <div>
        <span className="microlabel mb-1.5 block">Badge kind</span>
        <div className="flex flex-wrap gap-2">
          {(["student", "alumni"] as const).map((k) => (
            <label key={k} className="cursor-pointer">
              <input type="radio" name="kind" value={k} defaultChecked={k === "student"} className="peer sr-only" />
              <span className="inline-block rounded-pill border border-line px-4 py-1.5 text-sm text-ink/80 transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper dark:border-white/15 dark:text-cream/85 dark:peer-checked:border-cream dark:peer-checked:bg-cream dark:peer-checked:text-night">
                {k === "student" ? "Current student" : "Alumni"}
              </span>
            </label>
          ))}
        </div>
      </div>

      <Field label="Program">
        <select name="programId" className={inputCls}>
          <option value="">Select program</option>
          {PROGRAMS.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Batch">
        <input name="batch" type="text" placeholder="e.g. 2079" className={inputCls} />
      </Field>

      <Field label="What proof can you provide?">
        <textarea
          name="evidenceNote"
          rows={3}
          placeholder="e.g. TU ID card, transcript, institutional email domain…"
          className={inputCls}
        />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="rounded-pill border border-ink bg-ink px-6 py-3 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal disabled:opacity-40 dark:border-cream dark:bg-cream dark:text-night"
      >
        {pending ? "Filing…" : "Request the badge"}
      </button>

      <p className="border-t border-line pt-4 font-mono text-[0.6rem] leading-relaxed tracking-wide text-mut dark:border-white/10">
        Evidence is never shown publicly — it is reviewed by a moderator, stored
        encrypted-side, and automatically purged on a retention schedule. Only the
        badge survives.
      </p>
    </form>
  );
}