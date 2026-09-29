import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNepaliNumber(n: number): string {
  // approximate Devanagari numerals for display flourishes
  const map = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
  return String(n)
    .split("")
    .map((c) => (/\d/.test(c) ? map[Number(c)] : c))
    .join("");
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days}d ago`;
}

export function pct(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function signed(n: number): string {
  if (n === 0) return "0";
  return `${n > 0 ? "+" : "−"}${Math.abs(n)}`;
}

export function fmtRs(n?: number): string {
  if (n == null) return "—";
  if (n >= 1_000_000) return `Rs ${(n / 1_000_000).toFixed(1)}L`;
  if (n >= 100_000) return `Rs ${(n / 100_000).toFixed(1)}L`;
  return `Rs ${n.toLocaleString("en-IN")}`;
}