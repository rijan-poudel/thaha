"use client";

import { useActionState, useState } from "react";
import { submitReviewAction, type ContributeState } from "@/app/contribute/actions";
import { getCollege, collegePrograms, searchEntities, getProgram } from "@/lib/data/db";
import { DIMENSIONS } from "@/lib/data/dimensions";
import { cn } from "@/lib/utils";

const initial: ContributeState = { error: null };

export function ContributeForm() {
  const [state, formAction, pending] = useActionState(submitReviewAction, initial);
  const [collegeQuery, setCollegeQuery] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [programId, setProgramId] = useState("");
  const [matchOpen, setMatchOpen] = useState(false);
  const [dims, setDims] = useState<Record<string, number>>({});

  const college = collegeId ? getCollege(collegeId) : null;
  const programOptions = collegeId ? collegePrograms(collegeId) : [];

  const pickCollege = (id: string) => {
    setCollegeId(id);
    const c = getCollege(id);
    setCollegeQuery(c?.name ?? id);
    setMatchOpen(false);
    setProgramId("");
  };

  return (
    <form action={formAction} className="space-y-8">
      {state.error && (
        <p role="alert" className="rounded-sm border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad">
          {state.error}
        </p>
      )}

      <input type="hidden" name="collegeId" value={collegeId} />
      <input type="hidden" name="programId" value={programId} />
      {Object.entries(dims).map(([id, v]) => (
        <input key={id} type="hidden" name={`dim:${id}`} value={v} />
      ))}

      <div className="relative">
        <label className="microlabel mb-1.5 block">College in the file</label>
        <input
          value={collegeQuery}
          onChange={(e) => {
            setCollegeQuery(e.target.value);
            if (getCollege(e.target.value)?.name !== e.target.value) setCollegeId("");
          }}
          onFocus={() => setMatchOpen(true)}
          onBlur={() => setTimeout(() => setMatchOpen(false), 150)}
          placeholder="Type a college name — try “aarambh”"
          className="w-full rounded-sm border border-line bg-surface px-4 py-3 text-sm outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-2 dark:text-cream"
        />
        {matchOpen && collegeQuery.trim() && !college && (
          <div className="absolute z-10 mt-1 w-full border border-line bg-paper shadow-xl dark:border-white/12 dark:bg-night-2">
            {(() => {
              const hits = searchEntities(collegeQuery, 6).filter((h) => h.type === "college");
              return hits.length ? (
                hits.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onMouseDown={() => pickCollege(h.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-ink hover:bg-signal/10 dark:text-cream"
                  >
                    <span className="font-medium">{h.title}</span>
                    <span className="font-mono text-[0.6rem] text-mut">{h.meta}</span>
                  </button>
                ))
              ) : (
                <p className="px-4 py-2.5 text-sm text-mut">
                  Not on file yet — pick a college this campus actually offers, or skip ahead.
                </p>
              );
            })()}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="microlabel mb-1.5 block">Program</label>
          <select
            value={programId}
            onChange={(e) => setProgramId(e.target.value)}
            disabled={!college}
            className="w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-signal disabled:opacity-50 dark:border-white/15 dark:bg-night-2 dark:text-cream"
          >
            <option value="">{college ? "Select program" : "Pick a college first"}</option>
            {programOptions.map((cp) => {
              const p = getProgram(cp.programId);
              return (
                <option key={cp.programId} value={cp.programId}>
                  {p?.name ?? cp.programId}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label className="microlabel mb-1.5 block">Batch</label>
          <input
            name="batch"
            placeholder="e.g. 2079"
            className="w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-2 dark:text-cream"
          />
        </div>
        <div>
          <label className="microlabel mb-1.5 block">Fees you paid</label>
          <input
            name="paidFees"
            placeholder="e.g. Rs 160,000/yr"
            className="w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-2 dark:text-cream"
          />
        </div>
      </div>

      <div>
        <label className="microlabel mb-1.5 block">Your review · the text that survives</label>
        <textarea
          name="text"
          rows={5}
          placeholder="Keep it specific: what was true every week, what changed, what you'd tell the person behind you."
          className="w-full resize-none rounded-sm border border-line bg-surface px-4 py-3 text-sm leading-relaxed outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-2 dark:text-cream"
        />
      </div>

      <div>
        <label className="microlabel mb-1.5 block">Wish I knew before joining</label>
        <textarea
          name="wishIKnew"
          rows={2}
          placeholder="The honest one."
          className="w-full resize-none rounded-sm border border-line bg-surface px-4 py-3 text-sm outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-2 dark:text-cream"
        />
      </div>

      <div>
        <p className="microlabel mb-3">Score the dimensions you experienced</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {DIMENSIONS.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-3 border-b border-line py-2 dark:border-white/8">
              <span className="text-sm text-ink/85 dark:text-cream/85">{d.label}</span>
              <div className="flex items-center gap-1">
                {[-1, 0, 1].map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={dims[d.id] === v}
                    onClick={() => setDims((prev) => ({ ...prev, [d.id]: v }))}
                    className={cn(
                      "size-7 rounded-sm border font-mono text-xs transition-colors",
                      dims[d.id] === v
                        ? v === 1 ? "border-good bg-good/15 text-good" : v === -1 ? "border-bad bg-bad/15 text-bad" : "border-mixed bg-mixed/15 text-mixed"
                        : "border-line text-mut hover:border-ink dark:border-white/15",
                    )}
                  >
                    {v === 1 ? "↑" : v === -1 ? "↓" : "•"}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 dark:border-white/10">
        <p className="max-w-md font-mono text-[0.62rem] leading-relaxed tracking-wide text-mut">
          Saved as <b>pending</b>. A moderator publishes it; only then does it move
          real (non-demo) pulse metrics. Nothing here mixes with demo figures.
        </p>
        <button
          type="submit"
          disabled={pending || !college || !programId}
          className="rounded-pill border border-ink bg-ink px-6 py-3 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal disabled:opacity-40 dark:border-cream dark:bg-cream dark:text-night"
        >
          {pending ? "Filing…" : "Submit review"}
        </button>
      </div>
    </form>
  );
}