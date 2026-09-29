import Link from "next/link";
import { Wordmark } from "@/components/design/primitives";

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
    <footer className="mt-0 bg-forest-depths pb-24 text-pure-white md:pb-0">
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark className="text-pure-white" />
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-pale-fern">
              Know what a college is actually like before you join. Student-built,
              evidence-backed, and honest about what it doesn&apos;t know.
            </p>
            <p className="mt-4 text-[12px] font-medium uppercase tracking-[0.08em] text-lichen-sage">
              thaha · know before you join
            </p>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.head} aria-labelledby={`footer-${col.head}`}>
              <p id={`footer-${col.head}`} className="mb-3 text-[12px] font-medium uppercase tracking-[0.08em] text-lichen-sage">
                {col.head}
              </p>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link
                      href={l.href}
                      className="text-[14px] text-pale-fern transition-colors hover:text-electric-sprout"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-onyx-olive pt-6 text-[12px] text-lichen-sage sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl">
            thaha is a work-in-progress. Everything on this surface is{" "}
            <span className="font-medium text-pure-white">demo data</span> —
            fictional institutions, fictional people, and figures that are not
            evidence about any real campus.{" "}
            <Link href="/how-it-works" className="text-electric-sprout">
              What that means →
            </Link>
          </p>
          <p className="tracking-wide">NEPAL · 2026 · v0.1</p>
        </div>
      </div>
    </footer>
  );
}
