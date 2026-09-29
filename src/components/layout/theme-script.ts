/**
 * Theme bootstrap, shared by the pre-hydration <script> in the root layout and
 * the client toggle. Both must agree on the key, the storage shape and the
 * precedence rules, or the user gets a flash and a toggle that lies.
 *
 * Rules (in order):
 *   1. an explicit stored choice wins
 *   2. otherwise follow the OS preference
 *   3. "system" is stored as an explicit value so the toggle can offer a
 *      third state, and re-resolves on every load
 */

export const THEME_KEY = "thaha-theme";

export type ThemeChoice = "light" | "dark" | "system";

/**
 * Serialised into <head>. Must be ES5-safe, dependency-free, and
 * synchronous — it runs before paint.
 */
export function themeScript(key: string): string {
  return `(function(){try{
var k=${JSON.stringify(key)};
var s=null;try{s=localStorage.getItem(k)}catch(e){}
var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.classList.toggle("dark",d);
document.documentElement.style.colorScheme=d?"dark":"light";
}catch(e){}})();`;
}

/** Reads the stored choice. Never throws on a blocked/absent localStorage. */
export function readStoredTheme(): ThemeChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" || v === "system" ? v : null;
  } catch {
    return null;
  }
}

/** The theme that will actually render right now, resolving "system". */
export function resolvedTheme(choice: ThemeChoice): "light" | "dark" {
  if (choice !== "system") return choice;
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Apply a choice to the document. Safe to call from anywhere; a no-op on the
 * server. Kept here so the toggle and the store can never disagree about what
 * "dark" means.
 */
export function applyTheme(choice: ThemeChoice): void {
  if (typeof document === "undefined") return;
  const isDark = resolvedTheme(choice) === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
}

// ---------------------------------------------------------------------------
// Tiny external store for the theme choice.
//
// The toggle reads this through `useSyncExternalStore` rather than
// `useState`+`useEffect`. Reading localStorage in an effect and calling
// setState produced a second render on every mount and tripped React's
// "set-state-in-effect" lint rule; `useSyncExternalStore` is the primitive
// built for exactly this (SSR snapshot, then live client value), and it also
// gives us cross-tab sync for free.
// ---------------------------------------------------------------------------
const listeners = new Set<() => void>();
let storageBound = false;

function bindStorage(): void {
  if (storageBound || typeof window === "undefined") return;
  storageBound = true;
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key === THEME_KEY) for (const l of listeners) l();
  });
}

export function subscribeTheme(cb: () => void): () => void {
  bindStorage();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Current stored choice on the client; "system" when nothing is stored. */
export function themeSnapshot(): ThemeChoice {
  return readStoredTheme() ?? "system";
}

/** Persist a choice, apply it, and notify subscribers. */
export function setStoredTheme(choice: ThemeChoice): void {
  try {
    window.localStorage.setItem(THEME_KEY, choice);
  } catch {
    /* private mode — the class still applies for this page view */
  }
  applyTheme(choice);
  for (const l of listeners) l();
}
