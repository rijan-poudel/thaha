import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Callout, Clause, Clauses, CrossLinks, LongformHeader } from "@/components/design/longform";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "The terms for using thaha — accounts, contributions, honest use, and the limits of what this information can promise.",
  alternates: { canonical: "/terms" },
  robots: { index: false, follow: true },
};

export default function TermsPage() {
  return (
    <main>
      <LongformHeader
        index="05"
        label="the fine print"
        title={
          <>
            Terms, <span className="font-display italic">without the fog</span>
          </>
        }
        lede={
          <>
            These terms cover using thaha. They are written to be read, not to
            win an argument in court. Where they matter most is honesty: about
            what you post, and about what this site can promise you.
          </>
        }
        updated="last revised · 2026"
      />

      <Clauses>
        <Callout>
          <strong>Demo service, no promises of accuracy.</strong> In this build
          all content is fictional. Even in the live product, thaha aggregates
          what people and documents say — it is a guide, not a guarantee.
        </Callout>

        <Clause n="01" title="Using thaha">
          <p>
            You may use thaha for personal research and comparison. You may not
            scrape it at scale, republish it as your own, or use it to build a
            competing dataset without permission. Links back to our pages are
            always welcome.
          </p>
        </Clause>

        <Clause n="02" title="Your account">
          <Bullets>
            <li>You are responsible for keeping your password to yourself.</li>
            <li>
              Accounts are for people, not for institutions. A college may hold
              a representative account to publish sources and respond — it may
              not hold a student account to post reviews.
            </li>
            <li>
              Give accurate details where they are checked, and don&apos;t
              misrepresent who you are or where you studied.
            </li>
          </Bullets>
        </Clause>

        <Clause n="03" title="What you post">
          <p>
            You keep ownership of what you write. By posting it you give thaha
            permission to store, display and distribute it as part of the
            service — including, where relevant, in aggregated metrics.
          </p>
          <Bullets>
            <li>
              Post only what you actually experienced, about the institution and
              not about private individuals.
            </li>
            <li>
              Don&apos;t post someone else&apos;s private information, threats,
              or content that is unlawful.
            </li>
            <li>
              Reviews and threads are subject to the{" "}
              <Link href="/moderation">moderation policy</Link>. Breaking it may get a
              contribution hidden or an account removed.
            </li>
          </Bullets>
        </Clause>

        <Clause n="04" title="What thaha is not">
          <Bullets>
            <li>
              <strong>Not a ranking you can buy into.</strong> No payment moves
              a college&apos;s position.
            </li>
            <li>
              <strong>Not admissions advice.</strong> Fees, deadlines and
              requirements change; always confirm with the institution before
              acting.
            </li>
            <li>
              <strong>Not a guarantee of accuracy.</strong> We work hard to
              source what we publish and to label what we don&apos;t, but the
              information is provided as-is, and a metric built from reviews is
              an average of opinions, not a certified fact.
            </li>
          </Bullets>
        </Clause>

        <Clause n="05" title="Institutional responses and corrections">
          <p>
            If your institution believes something on thaha is inaccurate, you
            can publish a correction through a representative account or raise
            it in <Link href="/discussions">the discussions</Link>. Corrections are
            made by adding a better source in public — not by removing student
            content.
          </p>
        </Clause>

        <Clause n="06" title="Availability and changes">
          <p>
            thaha is a work in progress and may change, break or pause without
            notice. These terms may be updated as the product evolves; the
            revision date above will reflect it.
          </p>
        </Clause>

        <Clause n="07" title="Limitation of liability">
          <p>
            To the extent permitted by law, thaha is not liable for decisions
            you make on the basis of its content. That is the whole reason the{" "}
            <Link href="/how-it-works">evidence method</Link> exists: so you can see
            where a claim came from and judge it yourself, rather than take our
            word for it.
          </p>
        </Clause>

        <Clause n="08" title="Governing law">
          <p>These terms are governed by the laws of Nepal.</p>
        </Clause>

        <CrossLinks
          links={[
            { label: "Privacy", href: "/privacy" },
            { label: "Moderation policy", href: "/moderation" },
            { label: "About thaha", href: "/about" },
          ]}
        />
      </Clauses>
    </main>
  );
}
