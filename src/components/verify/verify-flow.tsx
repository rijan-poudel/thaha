"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { MoodFace } from "../mood-face";
import { COLLEGES } from "@/lib/data/colleges";
import {
  claimProof,
  clearProof,
  getProofSnapshot,
  getServerProofSnapshot,
  scanId,
  subscribeProof,
  type ScanProgress,
} from "@/lib/verify-client";
import type { College } from "@/lib/data/types";

type Step = 1 | 2 | 3;

const STEP_LABELS = ["Your college", "Check your ID", "You're in"];

const RECEIPTS = [
  { face: "fine" as const, text: "Scanned on your device — the photo never touches any server." },
  { face: "done" as const, text: "Burned after reading — canvas zeroed, image revoked." },
  { face: "numb" as const, text: "Only a score (one integer) and a timer ever reach the network." },
];

function Stepper({ current }: { current: Step }) {
  return (
    <ol className="mb-8 flex items-center gap-2" aria-label={`step ${current} of 3`}>
      {STEP_LABELS.map((label, i) => {
        const n = (i + 1) as Step;
        const state = n < current ? "done" : n === current ? "current" : "todo";
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[0.78rem] font-bold ${
                state === "current"
                  ? "bg-accent text-[#1c1916]"
                  : state === "done"
                    ? "bg-accent-wash text-accent-text"
                    : "bg-dim text-soft"
              }`}
              aria-current={state === "current" ? "step" : undefined}
            >
              {state === "done" ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 12.5l5 5L20 6.5" />
                </svg>
              ) : (
                n
              )}
            </span>
            <span className={`hidden text-[0.82rem] font-semibold sm:block ${state === "todo" ? "text-soft" : ""}`}>
              {label}
            </span>
            {i < STEP_LABELS.length - 1 && <span className="h-px flex-1 bg-hairline" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

export function VerifyFlow() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";

  const [step, setStep] = useState<Step>(1);
  const [college, setCollege] = useState<College | null>(null);
  const [query, setQuery] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<ScanProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [burning, setBurning] = useState(false);
  const [hp, setHp] = useState("");
  const existing = useSyncExternalStore(subscribeProof, getProofSnapshot, getServerProofSnapshot);
  const fileInput = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, []);

  const filtered = COLLEGES.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.shortName.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  function pick(c: College) {
    setCollege(c);
    setStep(2);
    setError(null);
  }

  function chooseFile(f: File | undefined) {
    if (!f) return;
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    const url = URL.createObjectURL(f);
    objectUrl.current = url;
    setFile(f);
    setPreview(url);
    setError(null);
  }

  async function startBurn() {
    if (!college || !file) return;
    setError(null);
    try {
      const result = await scanId(file, college, setProgress);
      setBurning(true);
      await new Promise((r) => setTimeout(r, 1250));
      if (objectUrl.current) {
        URL.revokeObjectURL(objectUrl.current);
        objectUrl.current = null;
      }
      await claimProof(college.slug, { score: result.score, ms: result.ms }, hp);
      setStep(3);
    } catch (e) {
      setBurning(false);
      setError(e instanceof Error ? e.message : "the scanner refused — try again");
    } finally {
      setProgress(null);
    }
  }

  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : college ? `/colleges/${college.slug}` : "/colleges";

  return (
    <div className="mx-auto max-w-[620px]">
      <div className="card p-6 sm:p-9">
        <Stepper current={step} />

        {/* -------- step 1: pick -------- */}
        {step === 1 && (
          <section aria-label="pick your college">
            <h2 className="display display-2">Which college do you survive?</h2>
            <p className="meta mt-1.5">Your proof only works for this one college.</p>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a college or city…"
              aria-label="search colleges"
              className="mt-4 w-full rounded-full border border-hairline bg-dim px-5 py-3 text-[0.95rem] transition-colors placeholder:text-soft focus:border-accent focus:bg-raise focus:outline-none"
            />
            <ul className="mt-3 max-h-[380px] space-y-1.5 overflow-y-auto pr-1">
              {filtered.map((c) => (
                <li key={c.slug}>
                  <button
                    type="button"
                    onClick={() => pick(c)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors hover:bg-dim"
                  >
                    <span>
                      <span className="block font-semibold">{c.name}</span>
                      <span className="meta !text-[0.78rem]">
                        {c.city} · {c.university}
                      </span>
                    </span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-soft" aria-hidden>
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="meta px-4 py-4">
                  Not on the wall yet. It&apos;s a demo — the eight fictional campuses above are
                  the whole country for now.
                </li>
              )}
            </ul>
          </section>
        )}

        {/* -------- step 2: scan -------- */}
        {step === 2 && college && (
          <section aria-label="check your student id">
            <h2 className="display display-2">Check your ID for {college.shortName}</h2>
            <p className="meta mt-1.5">
              A photo of your student card. It gets read right here in this tab, then burned.
            </p>

            <button
              type="button"
              className="meta mt-3 inline-flex items-center gap-1.5 !text-[0.8rem] hover:!text-fg"
              onClick={() => {
                setStep(1);
                setCollege(null);
                setFile(null);
                setPreview(null);
              }}
            >
              wrong college? go back
            </button>

            <div className="relative mt-4 grid min-h-[200px] place-items-center overflow-hidden rounded-2xl border border-dashed border-fg/30 bg-dim p-4">
              {preview ? (
                <div className={`max-h-[240px] ${burning ? "burn-away" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local object URL, intentionally not optimized */}
                  <img
                    src={preview}
                    alt="your student id, scanned locally"
                    className="max-h-[240px] w-auto rounded-xl object-contain"
                  />
                </div>
              ) : (
                <div className="py-6 text-center">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="mx-auto text-soft" aria-hidden>
                    <rect x="2.5" y="5.5" width="19" height="13" rx="2.5" />
                    <circle cx="8.5" cy="11" r="2" />
                    <path d="M5.5 16c.8-1.5 2-2 3-2s2.2.5 3 2M15 9.5h4M15 12.5h4M15 15.5h2.5" />
                  </svg>
                  <p className="meta mt-2.5">Your card appears here. On your screen only.</p>
                </div>
              )}
              {burning && (
                <span className="chip chip-accent pop-in absolute right-4 top-4">Burning…</span>
              )}
            </div>

            {progress && (
              <div className="mt-4">
                <p className="meta">
                  {progress.stage === "reading" ? "Reading the card…" : "Warming up the reader…"}
                </p>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-dim">
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-300"
                    style={{
                      width: `${Math.round((progress.stage === "reading" ? progress.progress : 0.05) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => chooseFile(e.target.files?.[0])}
            />
            <input
              type="text"
              name="website"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-px w-px opacity-0"
            />

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="btn btn-ghost" onClick={() => fileInput.current?.click()}>
                {preview ? "Different photo" : "Take / choose a photo"}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void startBurn()}
                disabled={!file || Boolean(progress)}
              >
                {progress ? "Reading…" : "Read it + burn it"}
              </button>
            </div>

            {error && <p className="meta mt-4 !text-danger">{error}</p>}
          </section>
        )}

        {/* -------- step 3: done -------- */}
        {step === 3 && college && (
          <section aria-label="verified" className="py-4 text-center">
            <span className="pop-in mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent text-[#1c1916]">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 12.5l5 5L20 6.5" />
              </svg>
            </span>
            <h2 className="display display-2 mt-5">You&apos;re verified.</h2>
            <p className="meta mx-auto mt-2 max-w-[26rem]">
              The card is ash, the proof is yours, nothing was stored. Valid for 90 days
              for {college.name} — then do it again.
            </p>
            <Link href={safeNext} className="btn btn-primary mt-7">
              Go scream →
            </Link>
          </section>
        )}
      </div>

      {/* -------- the privacy receipts -------- */}
      <div className="mt-6" aria-label="what happens to your id">
        <ol className="space-y-2.5">
          {RECEIPTS.map((r, i) => (
            <li key={i} className="card flex items-center gap-3.5 !rounded-2xl px-4 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-wash text-accent-text">
                <MoodFace mood={r.face} className="h-5 w-5" />
              </span>
              <p className="text-[0.9rem] leading-snug">{r.text}</p>
            </li>
          ))}
        </ol>
        <p className="meta mt-4">
          Don&apos;t believe it? Open the network tab while you scan — the photo stays on your
          phone. Full details in the{" "}
          <Link href="/privacy" className="link-accent">
            privacy promise
          </Link>
          .
        </p>
      </div>

      {existing && step !== 3 && (
        <div className="card mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="meta">
            You already hold a proof{existing.college ? ` for ${existing.college}` : ""}.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href={next.startsWith("/") ? next : "/colleges"} className="btn btn-primary !py-2 !text-[0.82rem]">
              Go scream
            </Link>
            <button type="button" className="link-accent text-[0.85rem]" onClick={() => clearProof()}>
              burn my proof
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
