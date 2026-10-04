"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useThemeMode, type ThemeMode } from "./prefs";

/** The system preference, reactive — the fallback when no explicit
 * choice is stored. Server snapshot is light. */
function useSystemDark(): boolean {
  return useSyncExternalStore(
    (callback) => {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", callback);
      return () => mq.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
    () => false,
  );
}

export function resolveTheme(mode: ThemeMode, systemIsDark: boolean): "light" | "dark" {
  if (mode) return mode;
  return systemIsDark ? "dark" : "light";
}

/** Applies the resolved theme to <html>. The pre-paint bootstrap in the
 * root layout owns the very first paint; this keeps it honest after that
 * (preference changes, storage from other tabs, mount). */
export function ThemeSync() {
  const [mode] = useThemeMode();
  const systemIsDark = useSystemDark();
  useEffect(() => {
    document.documentElement.dataset.theme = resolveTheme(mode, systemIsDark);
  }, [mode, systemIsDark]);
  return null;
}

/** The Sun/Moon switch. The icon swaps with a little rotation — one of
 * the few places framer is allowed on a control this small, because the
 * swap is always user-initiated. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [mode, setMode] = useThemeMode();
  const systemIsDark = useSystemDark();
  const dark = resolveTheme(mode, systemIsDark) === "dark";
  return (
    <button
      className={`iconButton ${className}`.trim()}
      aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
      onClick={() => setMode(dark ? "light" : "dark")}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? "sun" : "moon"}
          initial={{ rotate: -70, opacity: 0, scale: 0.7 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 70, opacity: 0, scale: 0.7 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          style={{ display: "grid", placeItems: "center" }}
        >
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
