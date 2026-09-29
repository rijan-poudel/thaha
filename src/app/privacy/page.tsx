import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Callout, Clause, Clauses, CrossLinks, LongformHeader } from "@/components/design/longform";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What thaha collects, why, where it lives, and what it refuses to log — written in plain language.",
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return (
    <main>
      <LongformHeader
        index="04"
        label="your data"
        title={
          <>
            What we collect, <span className="font-display italic">and why</span>
          </>
        }
        lede={
          <>
            A site that asks people to be honest about their college had better
            be honest about what it does with their data. This page describes
            what thaha actually stores when it runs — no more and no less.
          </>
        }
      />

      <Clauses>
        <Callout>
          <strong>This build is a demo and stores no accounts.</strong> With the
          demo dataset active, account creation, review submission and
          verification are disabled, so nothing you type here is persisted to a
          database. The commitments below describe the live system the product
          is built to become.
        </Callout>

        <Clause n="01" title="What we store">
          <Bullets>
            <li>
              <strong>Account.</strong> Your email address and a password. The
              password is stored only as a one-way hash by our authentication
              provider — we never see or keep the password itself.
            </li>
            <li>
              <strong>Profile.</strong> The display name you choose, and, if you
              are verified, the course and batch year attached to your public
              badge.
            </li>
            <li>
              <strong>Contributions.</strong> Reviews, threads, replies and votes
              you post, linked to your account. This is what makes them
              accountable and what lets you edit or withdraw them.
            </li>
            <li>
              <strong>Verification evidence.</strong> If you apply for a badge,
              the proof you submit is stored separately from your public
              profile, restricted to the verification process, and given a
              deletion date. See clause 04.
            </li>
          </Bullets>
        </Clause>

        <Clause n="02" title="What stays on your device">
          <Bullets>
            <li>
              <strong>Theme choice</strong> and your{" "}
              <strong>recent searches</strong> are saved in your browser&apos;s
              local storage. They are never sent to our servers, and clearing
              your browser data removes them.
            </li>
            <li>
              <strong>A session cookie</strong> keeps you signed in. It is
              HTTP-only and is only used to recognise your session — not to
              track you across other sites.
            </li>
          </Bullets>
        </Clause>

        <Clause n="03" title="Rate limiting">
          <p>
            Public forms (sign-in, review submission, verification) are rate
            limited per connection so one host can&apos;t flood them. The key is
            a trimmed form of the request&apos;s IP address, held in memory for
            the length of the time window and not written to any database. It is
            a fairness bucket, not an identity.
          </p>
        </Clause>

        <Clause n="04" title="Verification material is private">
          <p>
            Verification evidence — the document or detail that proves you were
            enrolled — is the one genuinely sensitive thing this service might
            hold, and it is walled off deliberately:
          </p>
          <Bullets>
            <li>
              It is stored separately from your public profile and from your
              reviews.
            </li>
            <li>
              It is readable only by the verification process, not by other
              users, not by moderators acting on content, and not by the public
              side of the site.
            </li>
            <li>
              The badge everyone else sees contains only your course and year —
              never your legal name, student ID, document image or private
              email.
            </li>
            <li>It carries a retention date, after which it is purged.</li>
          </Bullets>
        </Clause>

        <Clause n="05" title="What we never log">
          <p>
            We keep operational logs — errors, failed jobs, moderation events —
            because a service you can&apos;t debug is a service you can&apos;t
            trust. Verification material is the forbidden category: names,
            student IDs, emails, document hashes and evidence file keys are
            filtered out before anything is logged. Log records are built from
            an allow-list, not scrubbed after the fact.
          </p>
        </Clause>

        <Clause n="06" title="What we don't do">
          <Bullets>
            <li>No selling or renting your data.</li>
            <li>
              No advertising trackers, and no third-party analytics in this
              build.
            </li>
            <li>
              No using your review to market a college, or showing a college who
              you are.
            </li>
          </Bullets>
        </Clause>

        <Clause n="07" title="Your control">
          <p>
            You can edit or withdraw your contributions, and you can ask for
            your account and its data to be deleted. Deleting your account
            removes your profile and personal details; contributions may be kept
            in anonymised form so that a college&apos;s record doesn&apos;t
            silently change. Verification evidence is deleted on request and at
            its retention date regardless.
          </p>
        </Clause>

        <Clause n="08" title="Contact">
          <p>
            Questions about any of this belong in{" "}
            <Link href="/discussions">the discussions</Link>, where the answer is
            visible to everyone who has the same question.
          </p>
        </Clause>

        <CrossLinks
          links={[
            { label: "Terms", href: "/terms" },
            { label: "How evidence works", href: "/how-it-works" },
            { label: "Moderation policy", href: "/moderation" },
          ]}
        />
      </Clauses>
    </main>
  );
}
