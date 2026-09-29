import Link from "next/link";
import { Asterisk, MicroLabel } from "@/components/design/primitives";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl grow flex-col justify-center px-4 py-24 sm:px-6">
      <div className="rounded-[24px] border border-mist-green bg-bone-white p-8 sm:p-12 dark:border-onyx-olive dark:bg-night-2">
        <MicroLabel tone="signal">
          <Asterisk /> 404 · lost the trail
        </MicroLabel>
        <h1 className="display-3 mt-4">
          Nothing on file <span className="text-electric-sprout">here</span>
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/75 dark:text-cream/80">
          Every page on thaha points at a college, a program, a thread, or a
          ledger entry. This slug isn&apos;t any of those — maybe it was renamed,
          or never existed. Either way, we don&apos;t invent pages to fill the gap.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-[28px] inline-flex items-center gap-2 bg-electric-sprout px-4 py-2 text-sm font-medium text-onyx-olive transition-opacity hover:opacity-90"
          >
            front desk →
          </Link>
          <Link
            href="/explore"
            className="rounded-pill inline-flex items-center gap-2 border border-line px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink dark:border-white/20 dark:text-cream dark:hover:border-cream"
          >
            browse the directory
          </Link>
          <Link
            href="/discussions"
            className="rounded-pill inline-flex items-center gap-2 border border-line px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink dark:border-white/20 dark:text-cream dark:hover:border-cream"
          >
            check the thread rooms
          </Link>
        </div>
      </div>
    </main>
  );
}