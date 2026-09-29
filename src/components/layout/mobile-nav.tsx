"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchPalette } from "@/components/search/search-palette";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-line bg-paper/95 px-2 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-1.5 backdrop-blur-lg md:hidden dark:border-white/10 dark:bg-night/95"
    >
      {/* Explore */}
      <Link
        href="/explore"
        aria-current={pathname.startsWith("/explore") ? "page" : undefined}
        className={cn(
          "flex min-w-[3.2rem] flex-col items-center gap-0.5 rounded-md px-1.5 py-1 text-[0.62rem] font-medium transition-colors",
          pathname.startsWith("/explore") ? "text-signal font-semibold" : "text-ink/60 dark:text-cream/60"
        )}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" />
        </svg>
        <span>Explore</span>
      </Link>

      {/* Compare */}
      <Link
        href="/compare"
        aria-current={pathname.startsWith("/compare") ? "page" : undefined}
        className={cn(
          "flex min-w-[3.2rem] flex-col items-center gap-0.5 rounded-md px-1.5 py-1 text-[0.62rem] font-medium transition-colors",
          pathname.startsWith("/compare") ? "text-signal font-semibold" : "text-ink/60 dark:text-cream/60"
        )}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M8 4v16M16 4v16M3 8h5M11 16h5M16 8h5" />
        </svg>
        <span>Compare</span>
      </Link>

      {/* Center Action: + Review (Super prominent & playful) */}
      <Link
        href="/contribute"
        className="group relative -top-3 flex flex-col items-center"
        title="Spill college review"
      >
        <div className="flex size-11 items-center justify-center rounded-full border-2 border-paper bg-signal text-white shadow-lift transition-transform active:scale-95 group-hover:scale-105 dark:border-night">
          <span className="text-base">☕</span>
        </div>
        <span className="mt-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-wider text-signal">
          Review
        </span>
      </Link>

      {/* Discussions */}
      <Link
        href="/discussions"
        aria-current={pathname.startsWith("/discussions") ? "page" : undefined}
        className={cn(
          "flex min-w-[3.2rem] flex-col items-center gap-0.5 rounded-md px-1.5 py-1 text-[0.62rem] font-medium transition-colors",
          pathname.startsWith("/discussions") ? "text-signal font-semibold" : "text-ink/60 dark:text-cream/60"
        )}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a8 8 0 0 1-8 8H4l1.5-3.5A8 8 0 1 1 21 12Z" />
        </svg>
        <span>Talk</span>
      </Link>

      {/* Search */}
      <div className="flex min-w-[3.2rem] flex-col items-center gap-0.5 rounded-md px-1.5 py-1 text-[0.62rem] font-medium text-ink/60 dark:text-cream/60">
        <SearchPalette variant="icon" enableShortcut={false} />
        <span>Search</span>
      </div>
    </nav>
  );
}