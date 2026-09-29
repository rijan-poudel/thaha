import Link from "next/link";
import { LIVE_SIGNALS } from "@/lib/data/live";
import { SectionHead } from "@/components/design/primitives";

const ICONS: Record<string, React.ReactNode> = {
  review: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  ),
  mention: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <path d="M4 19V5h16v14H4ZM4 9h16M9 5v14" />
    </svg>
  ),
  fee: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <circle cx="12" cy="12" r="8.5" /><path d="M12 8v8M9.8 10.4c0-1 1-1.6 2.2-1.6s2.2.6 2.2 1.6-1 1.6-2.2 2.2-2.2 1.2-2.2 2.2 1 1.6 2.2 1.6 2.2-.6 2.2-1.6" />
    </svg>
  ),
  alumni: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <path d="m12 4 8 3-8 3-8-3 8-3ZM12 10v6c0 1.5-2 3-4 3s-4-1.5-4-3v-6" /><path d="M12 10v6c0 1.5 2 3 4 3s4-1.5 4-3v-6" />
    </svg>
  ),
  thread: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a8 8 0 0 1-8 8H4l1.5-3.5A8 8 0 1 1 21 12Z" />
    </svg>
  ),
  verify: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6Z" /><path d="m9 12 2 2 4-4" />
    </svg>
  ),
};

export function SignalsSection() {
  return (
    <section className="border-b border-line dark:border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <SectionHead
          index="04"
          label="Live feed"
          title={
            <>
              Student signals <span className="note normal-case text-mut">as they land</span>
            </>
          }
          note="Real contributions from verified students and alumni. No invented online counts."
        />

        <div className="mt-8 flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-widest text-mut">
          <span className="pulse-dot inline-block size-2 rounded-full bg-signal" />
          demo feed · updated continuously
        </div>

        <ul className="mt-4">
          {LIVE_SIGNALS.map((s, i) => (
            <li
              key={s.id}
              className="group flex items-center gap-4 border-b border-line py-3.5 transition-colors first:border-t dark:border-white/10"
            >
              <span className="hidden w-16 shrink-0 font-mono text-[0.62rem] tabular text-mut sm:block">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="grid size-9 shrink-0 place-items-center rounded-sm border border-line bg-surface text-ink/70 dark:border-white/15 dark:bg-night-2 dark:text-cream/75">
                {ICONS[s.kind]}
              </span>
              <p className="min-w-0 flex-1 truncate text-[0.92rem] text-ink/90 dark:text-cream/90">
                {s.collegeSlug ? (
                  <Link href={`/college/${s.collegeSlug}`} className="font-semibold text-signal hover:underline">
                    {s.collegeName}
                  </Link>
                ) : (
                  <span className="font-semibold">{s.collegeName}</span>
                )}{" "}
                {s.text.replace(`${s.collegeName}`, "").trim()}
              </p>
              <span className="shrink-0 font-mono text-[0.62rem] tracking-wide text-mut">{s.timeLabel} ago</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}