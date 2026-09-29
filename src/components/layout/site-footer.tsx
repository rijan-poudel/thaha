import Link from "next/link";
import { Wordmark } from "@/components/design/primitives";

/**
 * Every href here must resolve to a real route whose content matches its
 * label. The footer is where a reader looks for the site's commitments, so a
 * "Privacy" link pointing at /profile is worse than no link at all.
 */
const COLUMNS: { head: string; links: { label: string; href: string }[] }[] = [
  {
    head: "Explore",
    links: [
      { label: "All colleges", href: "/explore" },
      { label: "By city & program", href: "/explore" },
      { label: "Compare", href: "/compare" },
      { label: "Discussions", href: "/discussions" },
    ],
  },
  {
    head: "Community",
    links: [
      { label: "Ask a question", href: "/ask" },
      { label: "Write a review", href: "/contribute" },
      { label: "Get verified", href: "/verify" },
      { label: "Your profile", href: "/profile" },
    ],
  },
  {
    head: "Trust",
    links: [
      { label: "How evidence works", href: "/how-it-works" },
      { label: "About thaha", href: "/about" },
      { label: "Moderation policy", href: "/moderation" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line pb-24 md:pb-0 dark:border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-mut dark:text-cream-2">
              Know what a college is actually like before you join. Student-built,
              evidence-backed, and honest about what it doesn&apos;t know.
            </p>
            <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-widest text-mut dark:text-cream-2">
              thaha · know before you join
            </p>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.head} aria-labelledby={`footer-${col.head}`}>
              <p id={`footer-${col.head}`} className="microlabel mb-3">
                {col.head}
              </p>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-ink/75 transition-colors hover:text-signal dark:text-cream/80"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-mut sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-cream-2">
          <p className="max-w-2xl">
            thaha is a work-in-progress. Everything on this surface is{" "}
            <span className="font-medium text-ink dark:text-cream">demo data</span> —
            fictional institutions, fictional people, and figures that are not
            evidence about any real campus.{" "}
            <Link href="/how-it-works" className="text-signal underline decoration-dotted underline-offset-4">
              What that means →
            </Link>
          </p>
          <p className="font-mono tracking-wide">NEPAL · 2026 · v0.1</p>
        </div>
      </div>
    </footer>
  );
}
