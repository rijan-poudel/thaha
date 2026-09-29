import { SectionHead } from "@/components/design/primitives";

const CHAIN = [
  { n: "01", label: "Raw sources", text: "Official notices, verified reviews, public discussions — each kept in original form." },
  { n: "02", label: "Structured extraction", text: "AI reads them for signals like wifi_positive or fee_change — never invents ratings." },
  { n: "03", label: "Aggregation", text: "Signals combine into metrics, tags, and trends with sample sizes shown." },
  { n: "04", label: "You decide", text: "Every summary links back to the evidence it grew from. Judge for yourself." },
];

export function Manifesto() {
  return (
    <section className="relative overflow-hidden bg-ink text-paper dark:bg-night-2 dark:text-cream">
      {/* subtle rule texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 39px, currentColor 39px, currentColor 40px)",
        }}
      />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
        <SectionHead
          index="06"
          label="The whole point"
          title={
            <>
              The brochure said one thing.
              <br />
              <span className="note normal-case text-cream-2">Students said another.</span>
            </>
          }
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {CHAIN.map((step) => (
            <div key={step.n} className="border-t border-cream/25 pt-4">
              <p className="font-mono text-xs font-semibold text-signal tabular">{step.n}</p>
              <h3 className="mt-2 text-[1.05rem] font-bold">{step.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/70">{step.text}</p>
            </div>
          ))}
        </div>

        <p className="mt-12 max-w-2xl text-sm leading-relaxed text-cream/60">
          No universal score. No AI that &ldquo;ranks&rdquo; colleges out of thin air. When we
          don&apos;t know something, we say <em className="note">we don&apos;t know</em> — and show
          you the evidence gap instead of papering over it with a number.
        </p>
      </div>
    </section>
  );
}