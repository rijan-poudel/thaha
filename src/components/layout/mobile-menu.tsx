"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchPalette } from "@/components/search/search-palette";
import { signOutAction } from "@/lib/auth/actions";

interface NavLink {
  href: string;
  label: string;
}

/**
 * Overflow navigation for every width below `md`.
 *
 * This is a real dialog, not a dropdown: it is a modal surface, so it traps
 * focus, closes on Escape, restores focus to the trigger on close, and marks
 * the rest of the page `inert` while open. Without those, a keyboard user tabs
 * straight out of the open menu into content hidden behind it.
 */
export function MobileMenu({ links, signedIn }: { links: NavLink[]; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close on navigation — otherwise the menu survives a link click.
  // Adjusting during render (React's supported pattern) rather than in an
  // effect avoids a wasted paint with the stale menu still open.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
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

    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.addEventListener("keydown", onKey);

    // Stop the page behind the sheet from scrolling.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the panel.
    const raf = requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("a[href], button")?.focus();
    });

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      cancelAnimationFrame(raf);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? "Close menu" : "Open menu"}
        className="grid size-9 shrink-0 place-items-center rounded-full border border-pale-fern/35 text-pale-fern transition-colors hover:border-electric-sprout hover:text-electric-sprout md:hidden"
      >
        <span aria-hidden className="relative block h-3 w-4">
          <span
            className={
              "absolute left-0 block h-px w-4 bg-current transition-transform duration-200 " +
              (open ? "top-1.5 rotate-45" : "top-0")
            }
          />
          <span
            className={
              "absolute left-0 block h-px w-4 bg-current transition-transform duration-200 " +
              (open ? "top-1.5 -rotate-45" : "top-3")
            }
          />
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] md:hidden"
          // The backdrop is presentational; Escape and the links are the exits.
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" aria-hidden />
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="rise absolute inset-x-0 top-0 max-h-[100dvh] overflow-y-auto rounded-b-[28px] bg-onyx-olive px-4 pb-6 pt-4 text-pure-white shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="microlabel">Menu</p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className="grid size-9 place-items-center rounded-full border border-pale-fern/35 text-pale-fern"
              >
                <span className="sr-only">Close menu</span>
                <span aria-hidden>✕</span>
              </button>
            </div>

            <ul className="mt-4 space-y-px border-t border-onyx-olive">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className="flex items-center justify-between border-b border-onyx-olive py-3.5 text-lg font-medium text-pure-white transition-colors hover:text-electric-sprout"
                  >
                    {l.label}
                    <span aria-hidden className="text-mut">→</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-5">
              <SearchPalette variant="bar" enableShortcut={false} />
            </div>

            <div className="mt-5 flex flex-col gap-2">
              {signedIn ? (
                <>
                  <Link
                    href="/profile"
                    className="rounded-[28px] border border-pure-white px-4 py-2.5 text-center text-[14px] font-medium text-pure-white"
                  >
                    Your profile
                  </Link>
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="w-full rounded-[28px] border border-pale-fern/40 px-4 py-2.5 text-[14px] font-medium text-pale-fern transition-colors hover:border-bad hover:text-bad"
                    >
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link
                    href="/sign-in"
                    className="rounded-[28px] bg-electric-sprout px-4 py-2.5 text-center text-[14px] font-medium text-onyx-olive"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/sign-up"
                    className="rounded-[28px] border border-pure-white px-4 py-2.5 text-center text-[14px] font-medium text-pure-white"
                  >
                    Create an account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
