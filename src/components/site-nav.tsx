"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  getProofSnapshot,
  getServerProofSnapshot,
  subscribeProof,
} from "@/lib/verify-client";
import { getCollege } from "@/lib/data/colleges";
import { ThemeToggle } from "./theme-toggle";

// Clean sticky masthead: logo chip left, sentence-case links, proof status right.
export function SiteNav() {
  const proof = useSyncExternalStore(subscribeProof, getProofSnapshot, getServerProofSnapshot);
  const [open, setOpen] = useState(false);

  const college = proof ? getCollege(proof.college) : undefined;

  const links = (
    <>
      <Link href="/colleges" className="rounded-lg px-2 py-1.5 font-medium text-fg/80 no-underline transition-colors hover:bg-dim hover:text-fg">
        The wall
      </Link>
      <Link href="/manifesto" className="rounded-lg px-2 py-1.5 font-medium text-fg/80 no-underline transition-colors hover:bg-dim hover:text-fg">
        Manifesto
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-bg/85 backdrop-blur-md print:hidden">
      <nav className="mx-auto flex h-16 max-w-[1140px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 no-underline" aria-label="thaha — home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent font-deva text-[1.1rem] font-bold leading-none text-[#1c1916]">
            थ
          </span>
          <span className="text-[1.3rem] font-extrabold tracking-[-0.02em]">thaha</span>
        </Link>

        <div className="hidden items-center gap-1 sm:flex">{links}</div>

        <div className="flex items-center gap-2.5">
          {proof && college ? (
            <Link
              href={`/colleges/${college.slug}`}
              className="chip chip-outline hidden no-underline transition-colors hover:border-accent md:inline-flex"
              title="verified — tap to go to your wall"
            >
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
              verified · {college.shortName}
            </Link>
          ) : (
            <Link href="/verify" className="btn btn-primary hidden !py-2 !text-[0.85rem] sm:inline-flex">
              Get verified
            </Link>
          )}
          <ThemeToggle />
          <button
            type="button"
            aria-expanded={open}
            aria-label="menu"
            onClick={() => setOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-xl border border-hairline sm:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-hairline px-4 py-3 sm:hidden">
          <div className="flex flex-col gap-1">{links}</div>
          {proof && college ? (
            <p className="chip chip-outline mt-3">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
              verified · {college.shortName}
            </p>
          ) : (
            <Link href="/verify" className="btn btn-primary mt-3 w-full !text-[0.9rem]">
              Get verified
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
