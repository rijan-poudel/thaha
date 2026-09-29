"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import type { Thread } from "@/lib/data/types";
import { TrustBadge } from "@/components/ui/trust";
import { cn } from "@/lib/utils";

function VoteButton({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);
  const [voted, setVoted] = useState(false);
  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        type="button"
        aria-label="Upvote"
        onClick={() => {
          if (voted) return;
          setVoted(true);
          setCount((c) => c + 1);
        }}
        className={cn(
          "grid size-7 place-items-center rounded-sm border transition-all active:scale-90",
          voted
            ? "border-signal bg-signal text-paper"
            : "border-line text-mut hover:border-signal hover:text-signal dark:border-white/15",
        )}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 14 6-6 6 6" />
        </svg>
      </button>
      <span className={cn("tabular font-mono text-xs", voted && "font-bold text-signal")}>{count}</span>
    </div>
  );
}

function ReplyBox({ onSubmit }: { onSubmit: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSubmit(text.trim());
        setText("");
      }}
      className="mt-4"
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a reply… keep it factual, keep it kind."
        rows={2}
        className="w-full resize-none rounded-sm border border-line bg-surface px-3 py-2 text-sm outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-3 dark:text-cream"
      />
      <div className="mt-2 flex justify-end">
        <button
          type="submit"
          disabled={!text.trim()}
          className="rounded-pill border border-ink bg-ink px-3.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-widest text-paper transition-all hover:bg-signal disabled:opacity-40 dark:border-cream dark:bg-cream dark:text-night disabled:dark:opacity-30"
        >
          Reply
        </button>
      </div>
    </form>
  );
}

export function ThreadItem({ thread }: { thread: Thread }) {
  const [replies, setReplies] = useState(thread.replies);
  const [expanded, setExpanded] = useState(false);
  const addReply = (text: string) =>
    setReplies((r) => [
      ...r,
      {
        id: `local-${Date.now()}`,
        author: "you (demo)",
        tier: "community" as const,
        time: "now",
        votes: 0,
        body: text,
      },
    ]);

  return (
    <article className="border-b border-line py-6 dark:border-white/10">
      <div className="flex gap-4">
        <VoteButton initial={thread.votes} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              href={`/discussions/${thread.id}`}
              className="text-[1.05rem] font-bold leading-snug text-ink transition-colors hover:text-signal dark:text-cream sm:text-[1.2rem]"
            >
              {thread.title}
            </Link>
            {thread.tag && (
              <span className="rounded-pill border border-line px-2 py-0.5 font-mono text-[0.58rem] tracking-wide text-mut dark:border-white/15">
                #{thread.tag}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/75 dark:text-cream/80">{thread.body}</p>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.62rem] tracking-wide text-mut">
            <span>{thread.author}</span>
            <TrustBadge kind={thread.tier === "community" ? "community" : "verified"} />
            <span>{thread.time}</span>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-signal hover:underline"
            >
              {expanded ? "hide" : `${replies.length} replies`}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-4 space-y-3 border-l border-line pl-4 dark:border-white/15">
                  {replies.map((r) => (
                    <div key={r.id} className="text-sm">
                      <p className="leading-relaxed text-ink/80 dark:text-cream/85">{r.body}</p>
                      <p className="mt-1 flex items-center gap-2 font-mono text-[0.6rem] tracking-wide text-mut">
                        {r.author}
                        {(r.verified || r.tier !== "community") && <TrustBadge kind={r.tier === "community" ? "community" : "verified"} />}
                        <span>{r.time}</span>
                        <span className="tabular">▲ {r.votes}</span>
                      </p>
                    </div>
                  ))}
                  <ReplyBox onSubmit={addReply} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
}

export function ThreadList({ threads }: { threads: Thread[] }) {
  const [local, setLocal] = useState<Thread[]>(threads);
  const [compose, setCompose] = useState(false);
  const [title, setTitle] = useState("");

  const submitThread = () => {
    if (!title.trim()) return;
    setLocal((prev) => [
      {
        id: `local-thread-${Date.now()}`,
        slug: "local",
        title: title.trim(),
        body: "Your question is now in the room. As a demo, it lives in this session only.",
        author: "you (demo)",
        tier: "community",
        time: "now",
        votes: 1,
        replyCount: 0,
        tag: "new",
        replies: [],
      },
      ...prev,
    ]);
    setTitle("");
    setCompose(false);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setCompose((v) => !v)}
          className="rounded-pill border border-ink bg-ink px-4 py-2 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night"
        >
          {compose ? "Close composer" : "+ Start a discussion"}
        </button>
        <span className="font-mono text-[0.62rem] tracking-wide text-mut">{local.length} in the room</span>
      </div>

      {compose && (
        <div className="mb-6 border border-dashed border-line p-4 dark:border-white/22">
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            rows={2}
            placeholder="Ask something real — “How strict is attendance?” “Are Saturday classes common?”"
            className="w-full resize-none rounded-sm border border-line bg-surface px-3 py-2 text-sm outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-3 dark:text-cream"
          />
          <div className="mt-2 flex justify-end gap-2">
            <span className="mr-auto self-center font-mono text-[0.6rem] tracking-wide text-mut">
              anonymous posting supported · moderated
            </span>
            <button
              type="button"
              onClick={submitThread}
              disabled={!title.trim()}
              className="rounded-pill border border-ink bg-ink px-4 py-1.5 font-mono text-[0.65rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal disabled:opacity-40 dark:border-cream dark:bg-cream dark:text-night"
            >
              Post
            </button>
          </div>
        </div>
      )}

      {local.map((t) => (
        <ThreadItem key={t.id} thread={t} />
      ))}
    </div>
  );
}