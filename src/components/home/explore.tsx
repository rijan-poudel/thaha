import Link from "next/link";
import { EXPLORE_OPTIONS } from "@/lib/data/live";
import { SectionHead } from "@/components/design/primitives";

function ChipGrid({
  items,
  tone,
}: {
  items: { label: string; slug?: string; tag?: string }[];
  tone: "program" | "place" | "need";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => {
        const href =
          tone === "program"
            ? it.slug!
            : tone === "place"
              ? it.slug!
              : `/search?need=${it.tag}`;
        return (
          <Link
            key={it.label}
            href={href}
            className={
              tone === "program"
                ? "rounded-pill border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-all hover:border-signal hover:text-signal dark:border-white/15 dark:bg-night-2 dark:text-cream dark:hover:border-signal"
                : tone === "place"
                  ? "rounded-pill border border-ink bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night dark:hover:bg-signal dark:hover:text-paper"
                  : "rounded-pill border border-dashed border-line px-4 py-2 text-sm text-ink/80 transition-colors hover:border-signal hover:text-signal dark:border-white/25 dark:text-cream/85"
            }
          >
            {tone === "need" ? `#${it.label.toLowerCase()}` : it.label}
          </Link>
        );
      })}
    </div>
  );
}

export function ExploreSection() {
  return (
    <section className="border-b border-line dark:border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <SectionHead
          index="03"
          label="Explore"
          title={
            <>
              By what <span className="note normal-case text-mut">actually</span> matters
            </>
          }
          note="Brochures sort colleges by nothing you care about. Start from the question instead."
        />

        <div className="mt-10 grid gap-10 md:grid-cols-3">
          <div>
            <p className="microlabel mb-4">Start with a program</p>
            <ChipGrid tone="program" items={EXPLORE_OPTIONS.programs} />
            <p className="note mt-4 max-w-[16rem] text-sm">Every program has its own culture, even inside the same building.</p>
          </div>

          <div>
            <p className="microlabel mb-4">Start with a place</p>
            <ChipGrid tone="place" items={EXPLORE_OPTIONS.places} />
            <p className="note mt-4 max-w-[16rem] text-sm">Outside Kathmandu means outside the fee arms race. Usually.</p>
          </div>

          <div>
            <p className="microlabel mb-4">Start with what you won&apos;t compromise</p>
            <ChipGrid tone="need" items={EXPLORE_OPTIONS.whatMatters} />
            <p className="note mt-4 max-w-[16rem] text-sm">Students tag these in reviews — search reads the tags, not the slogans.</p>
          </div>
        </div>
      </div>
    </section>
  );
}