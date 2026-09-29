import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Callout, Clause, Clauses, CrossLinks, LongformHeader } from "@/components/design/longform";

export const metadata: Metadata = {
  title: "How evidence works",
  description:
    "How thaha turns student reviews, official sources and public documents into evidence — and what it refuses to claim without a source.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <main>
      <LongformHeader
        index="01"
        label="the method"
        title={
          <>
            A claim is only as good <span className="font-display italic">as its source</span>
          </>
        }
        lede={
          <>
            Most college pages tell you what an institution says about itself.
            thaha is built the other way round: every number on a college page
            has to point at something a person said, a document shows, or a
            source published — and when we don&apos;t have it, we say so.
          </>
        }
        updated="last revised · 2026"
      />

      <Clauses>
        <Callout>
          <strong>This build ships on demo data.</strong> The colleges, people,
          fees and figures you see are fictional and exist to exercise the
          product. Nothing here is evidence about a real campus, and none of it
          should be used to make a real decision. The method below is what the
          real data pipeline is built to enforce.
        </Callout>

        <Clause n="02" title="What counts as evidence">
          <p>
            Four kinds of input are allowed to back a statement on thaha, in
            descending order of weight:
          </p>
          <Bullets>
            <li>
              <strong>Official sources.</strong> Prospectuses, fee schedules,
              affiliation records and notices, published by the institution or a
              regulator. Marked <em>official</em> and given the strongest weight.
            </li>
            <li>
              <strong>Verified student responses.</strong> A review from someone
              whose enrolment we have checked carries more weight than an
              anonymous one, and is labelled as such.
            </li>
            <li>
              <strong>First-hand reviews.</strong> Structured answers from
              students and alumni, tied to a program and a batch year.
            </li>
            <li>
              <strong>Public documents.</strong> News reports, audit notes,
              accreditation pages — anything a reader can go and check.
            </li>
          </Bullets>
        </Clause>

        <Clause n="03" title="No summary without a source">
          <p>
            We do not publish summary text that isn&apos;t traceable. There is no
            &ldquo;overall vibe&rdquo; paragraph floating free of the reviews
            behind it: if a sentence can&apos;t show its references, it
            doesn&apos;t go on the page.
          </p>
          <p>
            In practice that means a metric on a college page is assembled from
            named inputs — review answers, verified responses, and sources — and
            the page tells you how many of each are behind the number. When the
            count is too low to mean anything, we show the gap rather than a
            confident-looking average.
          </p>
        </Clause>

        <Clause n="04" title="Reviews are structured, not just prose">
          <p>
            A review isn&apos;t a star rating. Contributors score specific
            dimensions — teaching, labs, fees, administration, and so on — and
            answer two free-text questions. The structured answers are what
            aggregate into metrics; the prose is there for context.
          </p>
          <p>
            Reviews are attributed to a program and a batch year, so a 2079 CSIT
            student&apos;s experience isn&apos;t silently averaged with someone
            who joined a different course a decade earlier.
          </p>
        </Clause>

        <Clause n="05" title="Verification, and what a badge means">
          <p>
            A verification badge means we checked that someone was actually
            enrolled where they say they were for the period they claim. It does
            not mean we endorse their opinion, and it does not turn a review into
            a fact.
          </p>
          <p>
            The check itself is private. The badge you see publicly is only the
            course and year — never the person&apos;s legal name, student number,
            ID document, or the evidence they uploaded. That material is kept
            separately, restricted to the verification process, and given a
            retention date so it doesn&apos;t live forever.
          </p>
        </Clause>

        <Clause n="06" title="What we get wrong, and how you can tell">
          <p>
            Averages are still averages. A metric built from nine reviews is
            fragile, and we label it that way instead of pretending otherwise.
            Fees drift upward mid-year; a figure is stamped with the date it was
            retrieved. Institutions change; a source that was true two years ago
            says so.
          </p>
          <p>
            When we correct something, the correction is part of the record —
            not a quiet edit. If you find a number that doesn&apos;t match its
            source,{" "}
            <Link href="/discussions">tell us in the open</Link> rather than by email,
            so everyone reads the same answer.
          </p>
        </Clause>

        <CrossLinks
          links={[
            { label: "About thaha", href: "/about" },
            { label: "Moderation policy", href: "/moderation" },
            { label: "Privacy", href: "/privacy" },
          ]}
        />
      </Clauses>
    </main>
  );
}
