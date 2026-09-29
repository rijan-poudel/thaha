import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-baseline gap-0.5 font-display text-[1.375rem] font-extrabold uppercase tracking-tight text-ink dark:text-cream",
        className,
      )}
      aria-label="thaha — home"
    >
      thah
      <span className="relative">
        a
        <span className="absolute -right-[0.2em] bottom-[0.12em] inline-block size-[0.16em] rounded-full bg-signal" />
      </span>
    </Link>
  );
}

/** the editorial asterisk marker used before section labels */
export function Asterisk({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "select-none font-mono text-[0.82em] font-normal text-signal",
        className,
      )}
    >
      ✳
    </span>
  );
}

export function MicroLabel({
  children,
  className,
  tone = "muted",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "muted" | "ink" | "signal";
}) {
  return (
    <span
      className={cn(
        "microlabel",
        tone === "ink" && "text-ink dark:text-cream",
        tone === "signal" && "text-signal",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** serif italic margin-note voice */
export function Note({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("note", className)}>{children}</span>;
}

/** section header with running number — the editorial spine of the site */
export function SectionHead({
  index,
  label,
  title,
  note,
  href,
  linkLabel,
  className,
}: {
  index: string;
  label: string;
  title: React.ReactNode;
  note?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("border-t border-line pt-4 dark:border-white/10", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <MicroLabel tone="ink" className="tabular">
          <Asterisk className="mr-2" /> {index} — {label}
        </MicroLabel>
        {href && linkLabel ? (
          <Link
            href={href}
            className="microlabel text-signal transition-colors hover:text-ink dark:hover:text-cream"
          >
            {linkLabel} →
          </Link>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 className="display-3 max-w-3xl">{title}</h2>
        {note ? <p className="note max-w-xs text-sm leading-snug">{note}</p> : null}
      </div>
    </div>
  );
}

/** dotted-leader data row (magazine TOC) */
export function LeaderRow({
  label,
  value,
  href,
  strong,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  href?: string;
  strong?: boolean;
}) {
  const inner = (
    <>
      <span className={cn("leader-label", strong ? "font-semibold text-ink dark:text-cream" : "text-ink/80 dark:text-cream/85")}>
        {label}
      </span>
      <span className="leader-dots" aria-hidden />
      <span className={cn("tabular whitespace-nowrap", strong ? "font-semibold text-ink dark:text-cream" : "text-mut dark:text-cream-2")}>
        {value}
      </span>
    </>
  );
  if (href)
    return (
      <Link href={href} className="leader group py-1 text-[0.9rem] text-ink hover:text-signal dark:text-cream">
        {inner}
      </Link>
    );
  return <div className="leader py-1 text-[0.9rem]">{inner}</div>;
}

export function VDivider({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-block h-4 w-px bg-line dark:bg-white/15", className)} />
  );
}

export function TagChip({
  children,
  href,
  onClick,
  active,
  tone = "default",
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  tone?: "default" | "signal" | "good";
}) {
  const cls = cn(
    "inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-[0.78rem] font-medium whitespace-nowrap transition-all duration-150",
    tone === "signal" && "border-signal/40 bg-signal/10 text-signal",
    tone === "good" && "border-good/40 bg-good/10 text-good dark:text-good",
    tone === "default" &&
      (active
        ? "border-ink bg-ink text-paper dark:border-cream dark:bg-cream dark:text-night"
        : "border-line bg-transparent text-ink/80 hover:border-ink/50 hover:text-ink dark:border-white/15 dark:text-cream/85 dark:hover:text-cream"),
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}