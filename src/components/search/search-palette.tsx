"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { searchEntities, type SearchItem } from "@/lib/data/search";
import { TRENDING_SEARCHES } from "@/lib/data/live";
import { cn } from "@/lib/utils";

const TYPE_BADGE: Record<SearchItem["type"], string> = {
  college: "CLG",
  university: "UNI",
  program: "PRG",
};

const RECENT_KEY = "thaha-recent";
const MAX_RECENT = 5;

type RecentEntry = { q: string; href: string | null };

function readRecent(): RecentEntry[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .map((v): RecentEntry | null => {
        if (typeof v === "string") return { q: v, href: null };
        if (v && typeof v === "object" && typeof (v as RecentEntry).q === "string") {
          const e = v as RecentEntry;
          return { q: e.q.slice(0, 60), href: typeof e.href === "string" && e.href.startsWith("/") ? e.href : null };
        }
        return null;
      })
      .filter((v): v is RecentEntry => v !== null)
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

function writeRecent(entries: RecentEntry[]): void {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(entries.slice(0, MAX_RECENT)));
  } catch {
    /* private mode — recents simply don't persist */
  }
}

/** Imperative handle so a parent can open the palette with a seeded query. */
export type SearchPaletteHandle = { open: (query?: string) => void };

type SearchPaletteProps = {
  enableShortcut?: boolean;
  variant?: "icon" | "bar";
};

export const SearchPalette = forwardRef<SearchPaletteHandle, SearchPaletteProps>(
  function SearchPalette(
    { enableShortcut = true, variant = "icon" }: SearchPaletteProps,
    ref,
  ) {
  // `open` drives behaviour; `mounted` drives presence. Splitting them is what
  // lets the dialog play a CSS exit before the node is torn down — the same
  // thing AnimatePresence did, without shipping the animation runtime.
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<RecentEntry[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const listboxId = useId();
  const optionId = useCallback((i: number) => `${listboxId}-opt-${i}`, [listboxId]);

  const results = useMemo(() => searchEntities(query), [query]);
  const hasQuery = query.trim().length > 0;
  const list = hasQuery ? results : [];

  const openPalette = useCallback((seed = "") => {
    if (exitTimer.current) {
      clearTimeout(exitTimer.current);
      exitTimer.current = null;
    }
    setRecent(readRecent());
    setQuery(seed);
    setActive(0);
    setMounted(true);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    if (exitTimer.current) clearTimeout(exitTimer.current);
    exitTimer.current = setTimeout(() => setMounted(false), 120);
  }, []);

  useEffect(() => () => {
    if (exitTimer.current) clearTimeout(exitTimer.current);
  }, []);

  useImperativeHandle(ref, () => ({ open: openPalette }), [openPalette]);

  // ⌘K / Ctrl-K / "/" to open, from anywhere on the page.
  useEffect(() => {
    if (!enableShortcut) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        !!target && (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        // Must go through openPalette/close rather than toggling `open`
        // directly: `mounted` is what actually puts the dialog in the DOM, so a
        // bare setOpen toggle would flip the state without ever rendering it.
        if (open) close();
        else openPalette();
        return;
      }
      if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        openPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enableShortcut, open, openPalette, close]);

  /*
   * Modal behaviour. The palette covers the page, so while it is open it must
   * behave like a dialog:
   *   · focus moves into it and is trapped inside it
   *   · Escape closes it and focus returns to whatever opened it
   *   · the page behind it cannot scroll
   * Previously focus stayed on the trigger, so Tab walked the whole document
   * behind the overlay while the search input was still visually on top.
   */
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() => inputRef.current?.focus());

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      cancelAnimationFrame(raf);
      previouslyFocused?.focus?.();
    };
  }, [open, close]);

  // Keep the highlighted option in view without yanking the whole page.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>("[data-active='true']")
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = useCallback(
    (item: SearchItem) => {
      const entry: RecentEntry = { q: item.title, href: item.href };
      const next = [entry, ...recent.filter((r) => r.href !== entry.href)].slice(0, MAX_RECENT);
      writeRecent(next);
      setRecent(next);
      close();
      router.push(item.href);
    },
    [recent, close, router],
  );

  const runRecent = (entry: RecentEntry) => {
    if (entry.href) {
      router.push(entry.href);
      close();
      return;
    }
    setQuery(entry.q);
    setActive(0);
  };

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={() => openPalette()}
          aria-label="Search colleges, programs, universities"
          aria-haspopup="dialog"
          aria-expanded={open}
          className="grid size-9 place-items-center rounded-full border border-pale-fern/35 text-pale-fern transition-all hover:border-electric-sprout hover:text-electric-sprout"
        >
          <SearchIcon />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => openPalette()}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="flex w-full items-center gap-3 rounded-[24px] border border-mist-green bg-pure-white px-4 py-3 text-left text-sm text-mut transition-all hover:border-electric-sprout hover:text-ink dark:border-pale-fern/30 dark:bg-forest-depths dark:text-pale-fern dark:hover:border-electric-sprout"
        >
          <SearchIcon />
          Search a college, course, city…
          <kbd className="ml-auto hidden rounded-sm border border-line px-1.5 py-0.5 font-mono text-[0.65rem] tracking-wide text-mut sm:block dark:border-white/15">
            ⌘K
          </kbd>
        </button>
      )}

      {mounted && (
          <div
            className={`fixed inset-0 z-[80] bg-ink/40 px-4 pt-[12vh] backdrop-blur-sm dark:bg-black/60 ${
              open ? "palette-scrim" : "palette-scrim-out"
            }`}
            onMouseDown={(e) => {
              // mousedown, not click: a click that starts inside the panel and
              // ends on the backdrop must not dismiss the dialog.
              if (!panelRef.current?.contains(e.target as Node)) close();
            }}
          >
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Search"
              className={`mx-auto flex max-h-[70vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-mist-green bg-paper shadow-pop dark:border-pale-fern/20 dark:bg-night-2 ${
                open ? "palette-panel" : "palette-panel-out"
              }`}
            >
              <div className="flex items-center gap-3 border-b border-line px-4 dark:border-white/10">
                <span className="shrink-0 text-mut">
                  <SearchIcon />
                </span>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      if (list.length) setActive((a) => (a + 1) % list.length);
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      if (list.length) setActive((a) => (a - 1 + list.length) % list.length);
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      if (list[active]) go(list[active]);
                    } else if (e.key === "Home" && list.length) {
                      e.preventDefault();
                      setActive(0);
                    } else if (e.key === "End" && list.length) {
                      e.preventDefault();
                      setActive(list.length - 1);
                    }
                  }}
                  placeholder="Try “csit under 10 lakh”, “good labs”, “BBA Pokhara”…"
                  className="w-full bg-transparent py-4 text-base outline-none placeholder:text-mut dark:text-cream"
                  // Combobox semantics: the input owns the listbox and reports
                  // which option is highlighted, so a screen reader announces
                  // results without focus ever leaving the field.
                  role="combobox"
                  aria-label="Search colleges, programs and universities"
                  aria-autocomplete="list"
                  aria-expanded={hasQuery}
                  aria-controls={hasQuery ? listboxId : undefined}
                  aria-activedescendant={hasQuery && list[active] ? optionId(active) : undefined}
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close search"
                  className="grid size-7 shrink-0 place-items-center rounded-full border border-line text-mut transition-colors hover:border-ink hover:text-ink dark:border-white/15 dark:hover:border-cream dark:hover:text-cream"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                {/* Announced without stealing focus. */}
                <p aria-live="polite" className="sr-only">
                  {hasQuery
                    ? `${list.length} result${list.length === 1 ? "" : "s"} for ${query}`
                    : "Type to search"}
                </p>

                {!hasQuery ? (
                  <div>
                    {recent.length > 0 && (
                      <div className="border-b border-line px-4 py-3 dark:border-white/10">
                        <p className="microlabel mb-2">Recent</p>
                        <div className="flex flex-wrap gap-2">
                          {recent.map((r) => (
                            <button
                              key={r.q + (r.href ?? "")}
                              type="button"
                              onClick={() => runRecent(r)}
                              className="rounded-pill border border-line px-3 py-1 text-xs text-ink/80 transition-colors hover:border-signal hover:text-signal dark:border-white/15 dark:text-cream/85"
                            >
                              {r.q}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="px-4 py-3">
                      <p className="microlabel mb-2">Trending</p>
                      <div className="flex flex-wrap gap-2">
                        {TRENDING_SEARCHES.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setQuery(t);
                              setActive(0);
                            }}
                            className="rounded-pill border border-line bg-surface px-3 py-1.5 text-xs text-ink/80 transition-colors hover:border-signal hover:text-signal dark:border-white/15 dark:bg-night-3 dark:text-cream/85"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : list.length === 0 ? (
                  <div className="px-4 py-8">
                    <p className="text-sm text-mut">
                      No matches for “{query}”.
                    </p>
                    <p className="mt-2 text-sm text-mut">
                      Try a college, a program, or a city — or{" "}
                      <button
                        type="button"
                        onClick={() => router.push(`/ask?q=${encodeURIComponent(query)}`)}
                        className="text-signal underline decoration-dotted underline-offset-4"
                      >
                        ask the community
                      </button>{" "}
                      instead.
                    </p>
                  </div>
                ) : (
                  <ul ref={listRef} id={listboxId} role="listbox" aria-label="Search results" className="py-2">
                    {list.map((item, i) => (
                      <li
                        key={`${item.type}-${item.id}`}
                        id={optionId(i)}
                        role="option"
                        aria-selected={i === active}
                        data-active={i === active}
                        // Pointer interaction lives on the <li>; the option is
                        // not itself a button. A <button> inside role="option"
                        // is invalid, and it made the row's accessible name
                        // duplicate across focusable and non-focusable nodes.
                        onMouseEnter={() => setActive(i)}
                        onClick={() => go(item)}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors",
                          i === active && "bg-paper-2 dark:bg-night-3",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "grid size-8 shrink-0 place-items-center rounded-sm border font-mono text-[0.6rem] font-semibold tracking-widest",
                            item.type === "college" && "border-signal/40 bg-signal/10 text-signal",
                            item.type === "university" && "border-good/40 bg-good/10 text-good",
                            item.type === "program" && "border-ink/30 text-ink/70 dark:border-white/25 dark:text-cream/80",
                          )}
                        >
                          {TYPE_BADGE[item.type]}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-ink dark:text-cream">
                            {item.title}
                          </span>
                          <span className="block truncate text-xs text-mut">{item.subtitle}</span>
                        </span>
                        <span aria-hidden className="ml-auto shrink-0 font-mono text-[0.6rem] tracking-widest text-mut">
                          {item.meta.toUpperCase()} ↵
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 font-mono text-[0.62rem] tracking-wide text-mut dark:border-white/10">
                <span>↑↓ navigate</span>
                <span>↵ open</span>
                <span>esc close</span>
                <span className="ml-auto">
                  {list.length > 0
                    ? `${list.length} match${list.length === 1 ? "" : "es"} · demo data`
                    : "demo data"}
                </span>
              </div>
            </div>
          </div>
      )}
    </>
  );
  },
);

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
}
