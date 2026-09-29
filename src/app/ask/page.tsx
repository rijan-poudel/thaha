import type { Metadata } from "next";
import { AskBox } from "@/components/ask/ask-box";
import { MicroLabel } from "@/components/design/primitives";
import { TrustBadge } from "@/components/ui/trust";

export const metadata: Metadata = { title: "Ask the record", robots: { index: false, follow: true }, alternates: { canonical: "/ask" } };

export default function AskPage() {
  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> ask the record
          </MicroLabel>
          <h1 className="display-2 mt-2">A question, with receipts</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            Type a question the way you&apos;d ask your seniors. The answer is composed
            only from evidence that already exists on this site — reviews, pulse
            signals, discussions, fee ledgers — and every sentence can be walked back to
            its source.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <AskBox />

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { t: "Grounded, not invented", d: "No generative free-association. Claims map to tagged mentions and source refs." },
            { t: "Honest about gaps", d: "Small sample? It says so. Thin evidence? It says so." },
            { t: "Always reversible", d: "Every answer leads back to the profiles and threads it was built from." },
          ].map((x) => (
            <div key={x.t} className="border border-line p-4 dark:border-white/12">
              <p className="text-sm font-bold text-ink dark:text-cream">{x.t}</p>
              <p className="mt-1.5 text-[0.82rem] leading-relaxed text-mut">{x.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-2 border-t border-line pt-6 dark:border-white/10">
          <TrustBadge kind="ai-summary" />
          <span className="microlabel self-center">— answers carry this badge and a generated date</span>
        </div>
      </div>
    </main>
  );
}