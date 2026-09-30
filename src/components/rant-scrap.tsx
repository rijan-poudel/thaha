"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoodFace } from "./mood-face";
import type { College, Rant } from "@/lib/data/types";
import { loadProof } from "@/lib/verify-client";
import { relativeTime } from "@/lib/utils";

function splitSentences(body: string): string[] {
  return body.split(/(?<=[.!?])\s+/).filter(Boolean);
}

interface Props {
  rant: Rant;
  college: College;
  /** where to send unverified clickers (usually the wall they were reading) */
  returnPath: string;
  fresh?: boolean;
  onGone?: (id: string) => void;
  onProofMissing?: () => void;
}

/**
 * A rant card on the wall. Tap a line to mark it felt — a soft tangerine
 * wash lands behind it. One felt per student per rant; hot lines from
 * other students arrive pre-lit.
 */
export function RantScrap({ rant, college, returnPath, fresh, onGone, onProofMissing }: Props) {
  const router = useRouter();
  const sentences = useMemo(() => splitSentences(rant.body), [rant.body]);
  const [lit, setLit] = useState<Set<number>>(
    () => new Set(Object.entries(rant.hot).filter(([, c]) => c >= 2).map(([k]) => Number(k))),
  );
  const [felt, setFelt] = useState(rant.felt);
  const [feltByMe, setFeltByMe] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [gone, setGone] = useState(false);

  async function press(line: number) {
    const proof = loadProof();
    if (!proof) {
      goVerify();
      return;
    }
    // personal highlight, even if the server already counted us
    setLit((prev) => new Set(prev).add(line));
    try {
      const res = await fetch(`/api/rants/${encodeURIComponent(rant.id)}/felt`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${proof.token}` },
        body: JSON.stringify({ line }),
      });
      if (res.status === 409) {
        setFeltByMe(true);
        setNote("you already felt this one — it still counts.");
        return;
      }
      if (res.status === 401) {
        goVerify();
        return;
      }
      if (!res.ok) throw new Error("failed");
      const data = (await res.json()) as { felt: number };
      setFelt(data.felt);
      setFeltByMe(true);
      setNote(null);
    } catch {
      setNote("network hiccup — try again");
    }
  }

  async function report() {
    const res = await fetch(`/api/rants/${encodeURIComponent(rant.id)}/report`, { method: "POST" });
    if (res.ok) {
      setGone(true);
      setNote("reported — five reports bury a rant.");
      setTimeout(() => onGone?.(rant.id), 900);
    } else {
      setNote("report didn't stick — try again");
    }
  }

  function goVerify() {
    if (onProofMissing) onProofMissing();
    else router.push(`/verify?next=${encodeURIComponent(returnPath)}`);
  }

  function onBodyClick() {
    if (!loadProof()) goVerify();
  }

  if (gone) {
    return (
      <article className="card grid min-h-[88px] place-items-center p-6" aria-label="reported rant removed">
        <p className="chip">removed</p>
      </article>
    );
  }

  return (
    <article className={`card p-6 ${fresh ? "card-in" : ""}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="chip">
          <MoodFace mood={rant.mood} className="h-4 w-4" />
          {rant.mood}
        </span>
      </div>

      <div role="group" aria-label="rant — tap a line to mark it felt" onClick={onBodyClick}>
        {sentences.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void press(i);
            }}
            className={`hl mr-[0.35em] inline text-left !text-[1.02rem] !font-normal !normal-case !tracking-normal ${lit.has(i) ? "is-lit" : ""}`}
            aria-label={`mark this line as felt${lit.has(i) ? " (already lit)" : ""}`}
          >
            {s}
          </button>
        ))}
      </div>

      <footer className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-hairline pt-3.5">
        <p className="meta">
          <Link href={`/colleges/${college.slug}`} className="font-semibold !text-accent-text no-underline hover:!text-fg">
            {college.shortName}
          </Link>{" "}
          · {relativeTime(rant.createdAt)}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void press(-1)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.8rem] font-semibold transition-colors ${
              feltByMe ? "bg-accent !text-[#1c1916]" : "border border-hairline hover:bg-dim"
            }`}
            aria-label={`felt — ${felt} students felt this`}
          >
            felt. <span aria-hidden>×</span>
            <span className="tabular-nums">{felt}</span>
          </button>
          <button
            type="button"
            onClick={() => void report()}
            className="meta !text-[0.75rem] hover:!text-danger"
            aria-label="report this rant"
          >
            report
          </button>
        </div>
      </footer>

      {note && <p className="meta mt-2.5">{note}</p>}
    </article>
  );
}
