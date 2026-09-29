import Link from "next/link";
import { Wordmark } from "@/components/design/primitives";
import { SearchPalette } from "@/components/search/search-palette";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { getSessionUser } from "@/lib/auth/session";

const LINKS = [
  { href: "/explore", label: "Explore" },
  { href: "/compare", label: "Compare" },
  { href: "/discussions", label: "Discussions" },
  { href: "/ask", label: "Ask" },
];

export async function SiteNav() {
  const user = await getSessionUser();
  const initials = (user?.displayName ?? user?.email ?? "?").slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur-md dark:border-white/10 dark:bg-night/85">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:gap-5 sm:px-6">
        <div className="flex items-center gap-3">
          <Wordmark />
          <span className="hidden items-center gap-1 rounded-xs border border-signal/30 bg-signal/10 px-1.5 py-0.5 font-mono text-[0.58rem] font-bold uppercase tracking-wider text-signal lg:inline-flex">
            <span className="inline-block size-1 rounded-full bg-signal animate-pulse" />
            Nepal
          </span>
        </div>

        {/* Primary nav */}
        <nav aria-label="Primary" className="ml-2 hidden items-center gap-4 md:flex lg:gap-6">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-[0.8125rem] font-medium text-ink/75 transition-colors hover:text-signal dark:text-cream/75 dark:hover:text-signal"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          {/* Prominent Quick "+ Spill Review" button */}
          <Link
            href="/contribute"
            className="group relative hidden items-center gap-1.5 rounded-pill border border-signal bg-signal px-3.5 py-1.5 font-mono text-[0.68rem] font-bold uppercase tracking-wider text-white shadow-xs transition-all hover:bg-signal-deep hover:shadow-md sm:inline-flex"
            title="Spill the tea — write an unfiltered college review"
          >
            <span>☕</span>
            <span>+ Spill Review</span>
          </Link>

          <SearchPalette variant="icon" enableShortcut />
          <ThemeToggle />

          {user ? (
            <Link
              href="/profile"
              aria-label="Your profile"
              title={user.displayName ?? user.email ?? "Your profile"}
              className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink/80 transition-all hover:border-ink hover:text-ink dark:border-white/15 dark:bg-night-2 dark:text-cream/80 dark:hover:border-cream"
            >
              <span aria-hidden className="font-mono text-[0.62rem] font-semibold">
                {initials}
              </span>
            </Link>
          ) : (
            <Link
              href="/sign-in"
              className="hidden rounded-pill border border-ink px-4 py-1.5 font-mono text-[0.65rem] uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-paper sm:block dark:border-cream dark:text-cream dark:hover:bg-cream dark:hover:text-night"
            >
              Sign in
            </Link>
          )}

          <MobileMenu links={[...LINKS, { href: "/contribute", label: "+ Spill Review" }]} signedIn={Boolean(user)} />
        </div>
      </div>
    </header>
  );
}
