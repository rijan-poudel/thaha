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
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-6 sm:px-6">
      <div className="pointer-events-auto mx-auto flex h-14 max-w-[1200px] items-center gap-2 rounded-[28px] bg-onyx-olive/90 px-3 shadow-[0_8px_32px_rgba(0,0,0,0.25)] backdrop-blur-md sm:gap-3 sm:px-4">
        <div className="flex items-center gap-2">
          <Wordmark className="text-pure-white" />
          <span className="hidden items-center rounded-[40px] bg-electric-sprout px-3 py-1 text-[8px] font-medium tracking-wide text-onyx-olive lg:inline-flex">
            Nepal
          </span>
        </div>

        <nav aria-label="Primary" className="ml-1 hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-[8px] px-3 py-[7px] text-[14px] font-medium text-lichen-sage transition-colors hover:text-pure-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SearchPalette variant="icon" enableShortcut />
          <ThemeToggle />

          {user ? (
            <Link
              href="/profile"
              aria-label="Your profile"
              title={user.displayName ?? user.email ?? "Your profile"}
              className="grid size-9 shrink-0 place-items-center rounded-full border border-pale-fern/40 text-pure-white/80 transition-colors hover:border-electric-sprout hover:text-electric-sprout"
            >
              <span aria-hidden className="text-[0.62rem] font-medium">
                {initials}
              </span>
            </Link>
          ) : (
            <Link
              href="/sign-in"
              className="hidden rounded-[28px] border border-pure-white px-4 py-1.5 text-[14px] font-medium text-pure-white transition-colors hover:bg-pure-white/10 sm:block"
            >
              Sign in
            </Link>
          )}

          <Link
            href="/contribute"
            className="hidden items-center rounded-[28px] bg-electric-sprout px-5 py-2 text-[14px] font-medium text-onyx-olive transition-opacity hover:opacity-90 sm:inline-flex"
            title="Spill the tea — write an unfiltered college review"
          >
            Spill a review
          </Link>

          <MobileMenu links={[...LINKS, { href: "/contribute", label: "Spill a review" }]} signedIn={Boolean(user)} />
        </div>
      </div>
    </header>
  );
}
