// Shared auth-form shells, styled to the thaha system (no generic SaaS).
"use client";

const inputCls =
  "w-full rounded-[24px] border border-mist-green bg-bone-white px-4 py-3 text-sm outline-none placeholder:text-mut focus:border-electric-sprout dark:border-pale-fern/25 dark:bg-forest-depths dark:text-cream";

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
          ? "rounded-[16px] border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad"
          : "rounded-[16px] border border-electric-sprout/40 bg-sprout-wash px-3 py-2 text-sm text-moss-shadow"
      }
    >
      {text}
    </p>
  );
}

export { inputCls };