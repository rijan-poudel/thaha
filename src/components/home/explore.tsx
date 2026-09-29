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
                ? "rounded-[28px] border border-mist-green bg-bone-white px-4 py-2 text-sm font-medium text-ink transition-all hover:border-electric-sprout hover:text-moss-shadow"
                : tone === "place"
                  ? "rounded-[28px] bg-electric-sprout px-4 py-2 text-sm font-medium text-onyx-olive transition-opacity hover:opacity-90"
                  : "rounded-[28px] border border-mist-green px-4 py-2 text-sm text-ink/80 transition-colors hover:border-electric-sprout hover:text-moss-shadow"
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
    <section className="bg-pure-white">
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 md:py-24">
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