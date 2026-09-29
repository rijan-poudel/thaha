import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Callout, Clause, Clauses, CrossLinks, LongformHeader } from "@/components/design/longform";

export const metadata: Metadata = {
  title: "Moderation policy",
  description:
    "The rules thaha applies to reviews, threads and replies — what gets hidden, what gets restored, and who decides.",
  alternates: { canonical: "/moderation" },
};

export default function ModerationPage() {
  return (
    <main>
      <LongformHeader
        index="03"
        label="the rules"
        title={
          <>
            Moderation, <span className="font-display italic">in the open</span>
          </>
        }
        lede={
          <>
            thaha carries opinions people put their name to, and some of those
            opinions are about institutions with money and lawyers. The
            moderation rules exist so the answer to &ldquo;why was this
            removed?&rdquo; is the same every time — not a judgement call made
            quietly.
          </>
        }
      />

      <Clauses>
        <Callout>
          <strong>Demo build.</strong> The moderation queue in this build is
          populated with fictional content. The rules below describe how the
          live system is designed to behave.
        </Callout>

        <Clause n="01" title="What gets removed">
          <p>A contribution is hidden when it does one of the following:</p>
          <Bullets>
            <li>
              <strong>Attacks a person.</strong> Named abuse, harassment, or
              targeting an individual student or staff member.
            </li>
            <li>
              <strong>Is not about the institution.</strong> Off-topic, spam,
              adverts, or referral farming.
            </li>
            <li>
              <strong>Doxxes someone.</strong> Publishing a private address,
              phone number, student ID, or other identifying material.
            </li>
            <li>
              <strong>Is invented.</strong> Reviews or &ldquo;experiences&rdquo;
              from someone who was not there. Astroturfing, by a college or
              anyone else, is the fastest way to get an account removed.
            </li>
            <li>
              <strong>Breaks the law.</strong> Defamation, threats, or content
              that would require us to remove it under Nepali law.
            </li>
          </Bullets>
        </Clause>

        <Clause n="02" title="What does not get removed">
          <Bullets>
            <li>
              <strong>Criticism.</strong> A negative review that is honest and
              first-hand stays up, however much an institution dislikes it.
            </li>
            <li>
              <strong>Naming a college by its problems.</strong> &ldquo;The labs
              were broken for a semester&rdquo; is a review, not an attack.
            </li>
            <li>
              <strong>Bad grammar, strong feelings, mixed opinions.</strong> We
              moderate for harm, not for tone or polish.
            </li>
            <li>
              <strong>Facts an institution would prefer you didn&apos;t
              see.</strong> Fee increases, staff turnover, accreditation
              trouble — all publishable if sourced.
            </li>
          </Bullets>
        </Clause>

        <Clause n="03" title="How decisions are made">
          <p>
            New reviews enter a queue in a <em>pending</em> state. A moderator
            reviews them against the rules above and either approves, hides, or
            asks for a change. Hiding is soft: the record stays in the database
            with a reason, so it can be restored and so the decision is
            auditable.
          </p>
          <p>
            Nothing is deleted outright. Moderation actions are recorded against
            the moderator who made them, and a decision can be reversed.
          </p>
        </Clause>

        <Clause n="04" title="Institutions and right of reply">
          <p>
            A college representative can publish official sources and post a
            response to a review or thread. They cannot delete, edit or hide
            student content — no such permission exists anywhere in the system.
            If an institution disputes a figure, the correction is made by
            publishing a better source, in public, not by removing the original.
          </p>
        </Clause>

        <Clause n="05" title="Appeals">
          <p>
            If your contribution was hidden and you think that was wrong, say so
            in <Link href="/discussions">the discussions</Link>. A second moderator
            looks at it. The outcome — and the reason — is recorded either way.
          </p>
        </Clause>

        <Clause n="06" title="Conflicts of interest">
          <p>
            Moderators may not act on reviews of an institution they are
            currently enrolled at or employed by. Where a conflict is declared,
            the item is reassigned.
          </p>
        </Clause>

        <CrossLinks
          links={[
            { label: "How evidence works", href: "/how-it-works" },
            { label: "About thaha", href: "/about" },
            { label: "Terms", href: "/terms" },
          ]}
        />
      </Clauses>
    </main>
  );
}
