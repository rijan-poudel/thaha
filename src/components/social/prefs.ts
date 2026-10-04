"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Local UI preferences — the open panels and the sidebar mode — persisted
 * in localStorage and read through useSyncExternalStore so SSR and the
 * first client render agree (the server snapshot is always the fallback,
 * preferences snap in after mount without setState-in-effect).
 */

export const PANEL_TYPES = [
  "search",
  "activity",
  "profile",
  "events",
  "colleges",
] as const;

export type PanelType = (typeof PANEL_TYPES)[number];

export type SidebarMode = "expanded" | "rail" | null;

const PANELS_KEY = "thaha:panels";
const SIDEBAR_KEY = "thaha:sidebar";
export const THEME_KEY = "thaha:theme";

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Parsed values are cached by raw string so getSnapshot stays referentially
// stable — a fresh parse per call would loop useSyncExternalStore forever.
const cache = new Map<string, { raw: string | null; parsed: unknown }>();

function getCached<T>(key: string, parse: (raw: string | null) => T): T {
  const raw = safeGet(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.parsed as T;
  const parsed = parse(raw);
  cache.set(key, { raw, parsed });
  return parsed;
}

function subscribe(key: string, callback: () => void) {
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(`thaha:${key}`, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(`thaha:${key}`, handler);
  };
}

function useLocalPref<T>(
  key: string,
  serverFallback: T,
  parse: (raw: string | null) => T,
): [T, (value: T) => void] {
  const value = useSyncExternalStore(
    (callback) => subscribe(key, callback),
    () => getCached(key, parse),
    () => serverFallback,
  );
  const set = useCallback(
    (next: T) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Private-mode storage failure: the pref just lives for this session.
      }
      window.dispatchEvent(new Event(`thaha:${key}`));
    },
    [key],
  );
  return [value, set];
}

function parsePanels(raw: string | null): PanelType[] {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is PanelType =>
      (PANEL_TYPES as readonly string[]).includes(item as string),
    );
  } catch {
    return [];
  }
}

function parseSidebar(raw: string | null): SidebarMode {
  if (!raw) return null;
  // useLocalPref stores JSON — strings arrive quoted ("expanded"). Accept
  // both the quoted form and a bare word defensively.
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed === "expanded" || parsed === "rail" ? parsed : null;
  } catch {
    return raw === "expanded" || raw === "rail" ? (raw as SidebarMode) : null;
  }
}

export function usePanels(): [PanelType[], (panels: PanelType[]) => void] {
  return useLocalPref<PanelType[]>(PANELS_KEY, [], parsePanels);
}

export function useSidebarMode(): [SidebarMode, (mode: SidebarMode) => void] {
  return useLocalPref<SidebarMode>(SIDEBAR_KEY, null, parseSidebar);
}

/** Explicit theme choice — null means "follow the system preference".
 * The pre-paint bootstrap in the root layout reads the same key. */
export type ThemeMode = "light" | "dark" | null;

function parseTheme(raw: string | null): ThemeMode {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return parsed === "dark" || parsed === "light" ? parsed : null;
  } catch {
    return raw === "dark" || raw === "light" ? (raw as ThemeMode) : null;
  }
}

export function useThemeMode(): [ThemeMode, (mode: ThemeMode) => void] {
  return useLocalPref<ThemeMode>(THEME_KEY, null, parseTheme);
}
