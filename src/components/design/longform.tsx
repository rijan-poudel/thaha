import Link from "next/link";
import { Asterisk, MicroLabel } from "@/components/design/primitives";
import { cn } from "@/lib/utils";

/**
 * Shared shell for the editorial/legal pages (/about, /how-it-works,
 * /moderation, /privacy, /terms). Five pages with the same header + numbered
 * clause structure shouldn't drift apart, and none of them should look like a
 * bolted-on legal appendix.
 */
export function LongformHeader({
  index,
  label,
  title,
  lede,
  updated,
}: {
  index: string;
  label: string;
  title: React.ReactNode;
  lede: React.ReactNode;
  updated?: string;
}) {
  return (
    <header className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <MicroLabel tone="signal">
          <Asterisk className="mr-1.5" /> {index} — {label}
        </MicroLabel>
        <h1 className="display-3 mt-2">{title}</h1>
        <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-ink/80 dark:text-cream/85">
          {lede}
        </p>
        {updated ? (
          <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-widest text-mut dark:text-cream-2">
            {updated}
          </p>
        ) : null}
      </div>
    </header>
  );
}

export function Clauses({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto max-w-3xl px-4 py-12 sm:px-6", className)}>
      <div className="space-y-10">{children}</div>
    </div>
  );
}

export function Clause({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`clause-${n}`} className="scroll-mt-28">
      <h2 id={`clause-${n}`} className="flex items-baseline gap-3 text-lg font-semibold text-ink dark:text-cream">
        <span className="tabular font-mono text-xs text-signal">{n}</span>
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink/75 dark:text-cream/80 [&_a]:text-signal [&_a]:underline [&_a]:decoration-dotted [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:text-ink [&_strong]:dark:text-cream">
        {children}
      </div>
    </section>
  );
}

export function Bullets({ children }: { children: React.ReactNode }) {
  return (
    <ul className="ml-4 list-disc space-y-2 marker:text-signal/70 [&>li]:pl-1">{children}</ul>
  );
}

export function CrossLinks({
  links,
}: {
  links: { label: string; href: string }[];
}) {
  return (
    <nav aria-label="Related pages" className="mt-12 border-t border-line pt-6 dark:border-white/10">
      <p className="microlabel mb-3">Read next</p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="text-sm font-medium text-ink transition-colors hover:text-signal dark:text-cream dark:hover:text-signal"
            >
              {l.label} →
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Consistent inline callout for "this is a demo" and similar disclaimers. */
export function Callout({ children }: { children: React.ReactNode }) {
  return (
    <aside className="rounded-sm border border-signal/30 bg-signal/5 px-4 py-3 text-sm leading-relaxed text-ink/80 dark:text-cream/85">
      {children}
    </aside>
  );
}
