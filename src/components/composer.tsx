"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { MoodFace } from "./mood-face";
import { MOODS, type College, type Mood, type Rant } from "@/lib/data/types";

const MAX = 400;
const MIN = 10;

interface Props {
  college: College;
  proof: { token: string } | null;
  onPosted: (rant: Rant) => void;
}

/**
 * The composer. Verified students write a rant, stamp a mood, post it.
 * Unverified visitors get one honest line and a single button.
 */
export function Composer({ college, proof, onPosted }: Props) {
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<Mood>("furious");
  const [state, setState] = useState<"idle" | "printing" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const hp = useRef<HTMLInputElement>(null);

  const len = body.trim().length;
  const tooLong = len > MAX;
  const tooShort = len < MIN;

  async function slam() {
    if (!proof || tooShort || tooLong || state === "printing") return;
    setState("printing");
    setError(null);
    try {
      const res = await fetch("/api/rants", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${proof.token}` },
        body: JSON.stringify({
          college: college.slug,
          body: body.trim(),
          mood,
          hp: hp.current?.value ?? "",
        }),
      });
      const data = (await res.json().catch(() => null)) as { rant?: Rant; error?: string } | null;
      if (!res.ok || !data?.rant) {
        setError(data?.error ?? "the wall refused that one — try again");
        setState("idle");
        return;
      }
      onPosted(data.rant);
      setBody("");
      setState("done");
      setTimeout(() => setState("idle"), 1800);
    } catch {
      setError("network hiccup — the scream didn't land");
      setState("idle");
    }
  }

  if (!proof) {
    return (
      <div className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="display display-2">Got something to say about {college.shortName}?</p>
            <p className="meta mt-1.5 max-w-[36rem]">
              Only verified students can post. One quick ID check on your own device — about
              40 seconds, and nothing gets stored.
            </p>
          </div>
          <Link href={`/verify?next=/colleges/${college.slug}`} className="btn btn-primary shrink-0">
            Get verified
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="card p-6 sm:p-7" aria-label="post a rant on this wall">
      {state === "done" ? (
        <div className="flex min-h-[180px] flex-col items-center justify-center gap-4 text-center">
          <span className="chip chip-accent pop-in !px-4 !py-1.5 !text-[0.9rem]">Posted</span>
          <p className="meta">It&apos;s on the wall. Go read the room.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="rant-body" className="display display-2">
              Say it about {college.shortName}
            </label>
            <p className={`meta tabular-nums ${tooLong ? "!text-danger" : ""}`}>
              {len}/{MAX} {tooLong ? "— too long" : len >= MIN ? "" : "— min 10 characters"}
            </p>
          </div>

          <textarea
            id="rant-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            maxLength={MAX + 80}
            placeholder="What happened? What did it cost you? Name no one, spare no detail."
            className="mt-3 w-full resize-y rounded-2xl border border-hairline bg-dim p-4 text-[1rem] leading-relaxed transition-colors placeholder:text-soft focus:border-accent focus:bg-raise focus:outline-none"
          />

          <input
            ref={hp}
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px opacity-0"
          />

          <fieldset className="mt-5">
            <legend className="meta mb-2">Pick your mood</legend>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  aria-pressed={mood === m}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[0.82rem] font-semibold transition-colors ${
                    mood === m ? "bg-accent !text-[#1c1916]" : "border border-hairline hover:bg-dim"
                  }`}
                >
                  <MoodFace mood={m} className="h-4.5 w-4.5" />
                  {m}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="meta">posting as nobody · from nowhere · {college.shortName}</p>
            <button
              type="button"
              onClick={() => void slam()}
              disabled={tooShort || tooLong || state === "printing"}
              className="btn btn-primary"
            >
              {state === "printing" ? "Posting…" : "Post to the wall"}
            </button>
          </div>

          {error && <p className="meta mt-3 !text-danger">{error}</p>}
        </>
      )}
    </section>
  );
}
