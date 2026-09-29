// Shared auth-form shells, styled to the thaha system (no generic SaaS).
"use client";

const inputCls =
  "w-full rounded-sm border border-line bg-surface px-4 py-3 text-sm outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-2 dark:text-cream";

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="microlabel mb-1.5 block text-ink/80 dark:text-cream/80">{label}</span>
      {children}
    </label>
  );
}

export function AuthNotice({ kind, text }: { kind: "error" | "notice"; text: string }) {
  if (!text) return null;
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={
        kind === "error"
          ? "rounded-sm border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad"
          : "rounded-sm border border-good/40 bg-good/10 px-3 py-2 text-sm text-good-deep dark:text-good"
      }
    >
      {text}
    </p>
  );
}

export { inputCls };