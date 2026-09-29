import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Callout, Clause, Clauses, CrossLinks, LongformHeader } from "@/components/design/longform";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why thaha exists, what it will and won't do, and who it's for — a student-built, evidence-first guide to Nepali colleges.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main>
      <LongformHeader
        index="02"
        label="who we are"
        title={
          <>
            Know before <span className="font-display italic">you join</span>
          </>
        }
        lede={
          <>
            thaha is a college guide for Nepal that assumes you can handle the
            truth. It exists because the information students actually need —
            what the fees really are, what the classes are really like, what
            people wish they had known — is scattered across group chats and
            guesswork.
          </>
        }
      />

      <Clauses>
        <Callout>
          <strong>This is a demo build.</strong> thaha is in active development.
          Every institution, person and figure in this build is fictional; the
          product surface is real, the data is not.
        </Callout>

        <Clause n="01" title="The problem">
          <p>
            Choosing a college in Nepal usually means choosing between an
            institution&apos;s marketing and an aunt&apos;s neighbour&apos;s
            cousin&apos;s opinion. Rankings are opaque, fees are quoted in
            ranges that don&apos;t survive contact with the bursar, and the one
            person who could tell you what the labs are really like has already
            graduated and moved on.
          </p>
        </Clause>

        <Clause n="02" title="What we do">
          <Bullets>
            <li>
              Collect structured reviews from students and alumni, tied to the
              program and batch year they actually experienced.
            </li>
            <li>
              Keep official documents and public sources next to the numbers
              they support, so any figure can be traced back.
            </li>
            <li>
              Refuse to state things we can&apos;t source — and show the gaps
              when the evidence is thin.
            </li>
            <li>
              Let you compare colleges on the dimensions that matter, with the
              math shown rather than hidden.
            </li>
          </Bullets>
        </Clause>

        <Clause n="03" title="What we won't do">
          <Bullets>
            <li>
              <strong>Sell ranking placement.</strong> A college cannot pay to
              move up, and there is no &ldquo;premium&rdquo; slot.
            </li>
            <li>
              <strong>Let institutions edit student reviews.</strong> A college
              can publish official sources and respond — it cannot delete or
              rewrite what students said.
            </li>
            <li>
              <strong>Publish a number without its inputs.</strong> No
              confident-looking average built on nothing.
            </li>
            <li>
              <strong>Fake the room.</strong> No invented reviews, no astroturf
              threads, no fabricated &ldquo;student&rdquo; quotes.
            </li>
          </Bullets>
        </Clause>

        <Clause n="04" title="Editorial independence">
          <p>
            Reviews, sources and corrections carry more weight than any claim we
            make ourselves. If a source contradicts a summary, the source wins
            and the summary changes.
          </p>
        </Clause>

        <Clause n="05" title="How it&apos;s built">
          <p>
            thaha is a web application built with a small, deliberately boring
            stack, and it is being developed in the open. The design principle
            is that trust is a feature you engineer, not a word you put in the
            footer: provenance, moderation and privacy are part of the data
            model, not afterthoughts layered on top.
          </p>
          <p>
            Read the method in detail on{" "}
            <Link href="/how-it-works">how evidence works</Link>, and the rules we
            enforce in our <Link href="/moderation">moderation policy</Link>.
          </p>
        </Clause>

        <Clause n="06" title="Get in touch">
          <p>
            The fastest way to reach us is in public: post in{" "}
            <Link href="/discussions">the discussions</Link>, where the answer stays
            useful to the next person with the same question.
          </p>
        </Clause>

        <CrossLinks
          links={[
            { label: "How evidence works", href: "/how-it-works" },
            { label: "Moderation policy", href: "/moderation" },
            { label: "Privacy", href: "/privacy" },
          ]}
        />
      </Clauses>
    </main>
  );
}
