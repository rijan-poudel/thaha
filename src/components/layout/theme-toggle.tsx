"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  applyTheme,
  setStoredTheme,
  subscribeTheme,
  themeSnapshot,
  type ThemeChoice,
} from "./theme-script";

const OPTIONS: { value: ThemeChoice; label: string; icon: "sun" | "moon" | "auto" }[] = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
  { value: "system", label: "System", icon: "auto" },
];

/**
 * Three-state theme control: light / dark / follow the OS.
 *
 * The choice is PERSISTED. The previous version read `thaha-theme` and never
 * wrote it, so every fresh visit restarted in light mode. The initial render
 * is deliberately `null` and filled in after mount: the server has no idea
 * what the visitor chose, and guessing produced a hydration mismatch on both
 * the icon and the label. Until it resolves, the control is inert rather than
 * wrong.
 */
export function ThemeToggle() {
  // `null` only on the server / first hydration pass, where the stored choice
  // is unknown. useSyncExternalStore swaps in the real value immediately after.
  const choice = useSyncExternalStore<ThemeChoice | null>(
    subscribeTheme,
    themeSnapshot,
    () => null,
  );

  // Follow the OS live while the choice is "system".
  useEffect(() => {
    if (choice !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [choice]);

  const pick = useCallback((next: ThemeChoice) => {
    setStoredTheme(next);
  }, []);

  const active = choice ?? "system";

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className="flex items-center gap-0.5 rounded-full border border-line p-0.5 dark:border-white/15"
    >
      {OPTIONS.map((o) => {
        const selected = active === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            // Until the stored value has loaded, every option is non-interactive
            // so a fast click can't be overwritten by the mount effect.
            disabled={choice === null}
            onClick={() => pick(o.value)}
            title={`${o.label} theme`}
            className={
              selected
                ? "grid size-8 place-items-center rounded-full bg-ink text-paper transition-colors dark:bg-cream dark:text-night"
                : "grid size-8 place-items-center rounded-full text-mut transition-colors hover:text-ink disabled:opacity-40 dark:hover:text-cream"
            }
          >
            <span className="sr-only">{o.label} theme</span>
            <Icon name={o.icon} />
          </button>
        );
      })}
    </div>
  );
}

function Icon({ name }: { name: "sun" | "moon" | "auto" }) {
  const common = {
    width: 14,
    height: 14,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (name === "sun") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2m0 15v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2.5 12h2m15 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  }
  if (name === "moon") {
    return (
      <svg {...common}>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="2.5" y="4.5" width="19" height="13" rx="2" />
      <path d="M8 21h8m-4-3.5V21" />
    </svg>
  );
}
