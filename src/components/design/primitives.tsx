import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-baseline gap-0.5 font-sans text-[1.125rem] font-semibold tracking-[-0.02em] text-ink dark:text-cream",
        className,
      )}
      aria-label="thaha — home"
    >
      thah
      <span className="relative">
        a
        <span className="absolute -right-[0.18em] bottom-[0.12em] inline-block size-[0.16em] rounded-full bg-electric-sprout" />
      </span>
    </Link>
  );
}

export function Asterisk({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "select-none font-serif text-[0.82em] font-normal text-electric-sprout",
        className,
      )}
    >
      *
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
        tone === "signal" && "text-electric-sprout",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Note({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("note", className)}>{children}</span>;
}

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
    <div className={cn("pt-2", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <MicroLabel className="tabular">
          <Asterisk className="mr-2" /> {index} — {label}
        </MicroLabel>
        {href && linkLabel ? (
          <Link
            href={href}
            className="text-[14px] font-medium text-electric-sprout transition-colors hover:text-ink dark:hover:text-cream"
          >
            {linkLabel} →
          </Link>
        ) : null}
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 className="display-3 max-w-3xl">{title}</h2>
        {note ? <p className="note max-w-xs text-[16px] leading-snug">{note}</p> : null}
      </div>
    </div>
  );
}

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
      <Link href={href} className="leader group py-1 text-[0.9rem] text-ink hover:text-electric-sprout dark:text-cream">
        {inner}
      </Link>
    );
  return <div className="leader py-1 text-[0.9rem]">{inner}</div>;
}

export function VDivider({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-block h-4 w-px bg-line dark:bg-pale-fern/20", className)} />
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
    "inline-flex items-center gap-1.5 rounded-[20px] border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all duration-150",
    tone === "signal" && "border-electric-sprout/40 bg-sprout-wash text-moss-shadow",
    tone === "good" && "border-deep-verdant/40 bg-sprout-wash text-moss-shadow",
    tone === "default" &&
      (active
        ? "border-onyx-olive bg-onyx-olive text-pure-white dark:border-electric-sprout dark:bg-electric-sprout dark:text-onyx-olive"
        : "border-mist-green bg-transparent text-ink/80 hover:border-onyx-olive hover:text-ink dark:border-pale-fern/25 dark:text-cream/85 dark:hover:text-cream"),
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
