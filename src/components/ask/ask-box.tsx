"use client";

import { useState } from "react";
import Link from "next/link";
import { searchEntities, getCollege, collegePulse, tagsFor, getUniversity } from "@/lib/data/db";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  "Is Aarambh worth Rs 160k a year?",
  "Which college has the most reliable labs?",
  "How are Chautari BBA fees splitting opinions?",
  "What do students really say about Pashupati results?",
];

function draftAnswer(q: string) {
  const hits = searchEntities(q, 3);
  const college = hits.map((h) => getCollege(h.id)).find((c) => c);
  if (!college && hits[0]?.type !== "college") {
    return {
      headline: "No demo profile matches that yet.",
      body: `I couldn't map “${q}” to a college profile in the demo dataset. Try a college name, a program, or a need like "labs" or "fees".`,
      refs: [] as string[],
    };
  }
  const c = college!;
  const pulse = collegePulse(c.id);
  const tags = tagsFor(c.id);
  const top = [...pulse].sort((a, b) => b.score - a.score)[0];
  const low = [...pulse].sort((a, b) => a.score - b.score)[0];
  const topTag = [...tags].sort((a, b) => b.count - a.count)[0];
  return {
    headline: `On current evidence, ${c.shortName}'s verdict is "it depends on your dimension of interest."`,
    body: `The record shows ${c.shortName} scores highest on ${top?.label} (${top?.score}) and weakest on ${low?.label} (${low?.score}). Over ${tags.reduce((a, t) => a + t.count, 0)} tagged mentions, "${topTag?.label}" appears most often with ${topTag?.split.good}/${topTag?.split.bad + topTag?.split.mixed} good/mixed-bad. ${getUniversity(c.universityId)?.shortName} affiliates it; fees are on file program by program.`,
    refs: [`/college/${c.slug}`, topTag ? `/college/${c.slug}/reviews#${topTag.id}` : "", `/college/${c.slug}/discussions`].filter(Boolean),
  };
}

export function AskBox() {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<ReturnType<typeof draftAnswer> | null>(null);
  const [asked, setAsked] = useState("");

  const ask = (question: string) => {
    setAsked(question);
    setAnswer(draftAnswer(question));
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-end gap-3 border-b border-line pb-3 dark:border-white/10">
          <textarea
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), ask(q))}
            rows={2}
            aria-label="Ask a question about a college"
            placeholder="Ask anything about a college — “How harsh is attendance?”"
            className="flex-1 resize-none bg-transparent text-[1.35rem] font-semibold leading-snug text-ink outline-none placeholder:text-mut dark:text-cream"
          />
          <button
            type="button"
            onClick={() => ask(q)}
            disabled={!q.trim()}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-ink bg-ink text-paper transition-colors hover:bg-signal disabled:opacity-40 dark:border-cream dark:bg-cream dark:text-night"
            aria-label="Ask"
          >
            →
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setQ(ex)}
              className="rounded-pill border border-line px-3 py-1 text-[0.75rem] text-mut transition-colors hover:border-signal hover:text-signal dark:border-white/15"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      <div
        className={cn(
          "border border-line p-6 dark:border-white/12",
          answer ? "bg-surface dark:bg-night-2" : "border-dashed dark:border-white/22 bg-transparent",
        )}
      >
        {asked && answer ? (
          <>
            <p className="font-mono text-[0.62rem] tracking-widest text-mut">
              question · “{asked}”
            </p>
            <h3 className="display-3 mt-3">{answer.headline}</h3>
            <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-ink/80 dark:text-cream/85">{answer.body}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {answer.refs.map((r) => (
                <Link
                  key={r}
                  href={r}
                  className="rounded-pill border border-line px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-signal hover:border-signal"
                >
                  full evidence →
                </Link>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-mut">
            Answers are <b>drafted from the seed record on file</b> — same pipeline the
            production extractor uses, but offline. Every answer shows its way back to
            evidence. Nothing on this page is generated from thin air.
          </p>
        )}
      </div>
    </div>
  );
}

export { draftAnswer };