import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "manifesto",
  description:
    "What thaha is, what it refuses, and why the wall only takes verified students with burned IDs.",
  alternates: { canonical: "/manifesto" },
};

export default function ManifestoPage() {
  return (
    <article className="mx-auto max-w-[720px] px-4 py-12 sm:px-6">
      <h1 className="display display-1">Manifesto</h1>

      <div className="mt-10 space-y-9 text-[1.05rem] leading-[1.75]">
        <p>
          <span className="font-deva font-bold text-accent-text">थाहा</span> means{" "}
          <em>to know</em>. Not to guess, not to hope, not to trust the brochure with the drone
          shot on the cover. In Nepal, choosing a bachelor&apos;s degree means betting four
          years and your family&apos;s savings on information that was written by the people
          selling it to you.
        </p>

        <p className="display text-[1.5rem] leading-snug">
          Every college has two faces. The one in the brochure, and the one at 7 a.m.
        </p>

        <p>
          The one at 7 a.m. is the true one. So this site is a wall — a public, permanent place
          where students say what actually happens. The fee that grew a &ldquo;development
          charge.&rdquo; The placement cell that is one Google Sheet. The results that came
          after you&apos;d already given up waiting. And also the teacher who stayed back
          unpaid, the canteen momo that carries the whole campus, the batch that became family.
        </p>

        <section>
          <h2 className="display display-2 mb-4">We believe</h2>
          <ul className="space-y-3">
            <li className="card !rounded-2xl p-4">
              <strong>Students over brochures.</strong> Ground truth beats marketing copy, every
              single time.
            </li>
            <li className="card !rounded-2xl p-4">
              <strong>Anonymity over clout.</strong> No handles, no followers, no profiles. You
              can&apos;t build a personal brand on a wall that doesn&apos;t know your name.
            </li>
            <li className="card !rounded-2xl p-4">
              <strong>Rage with receipts.</strong> Anger is allowed. Specifics are required.
              &ldquo;The wifi is one router outside the admin block&rdquo; says more than a star
              rating ever will.
            </li>
            <li className="card !rounded-2xl p-4">
              <strong>Free means free.</strong> No ads, no sponsored spots, no
              &ldquo;featured&rdquo; colleges, no consultancy tie-ups. There is nothing to sell
              you here.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="display display-2 mb-4">We don&apos;t</h2>
          <ul className="space-y-3">
            <li className="card !rounded-2xl p-4">
              Collect your name, email, phone, birthday, or student ID number. There is no
              account to make because there is no database of you.
            </li>
            <li className="card !rounded-2xl p-4">
              Keep your ID card photo. It is scanned on your device and burned on read — the
              network tab is the proof.
            </li>
            <li className="card !rounded-2xl p-4">
              Rank colleges. A wall is not a leaderboard. Moods and felt counts are weather,
              not verdicts.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="display display-2 mb-4">Honesty about the gate</h2>
          <p>
            The ID check is a <em>speed bump, not a fortress</em> — and we say so. It stops lazy
            spam, drive-by bots, and marketers who don&apos;t own a student card. It will not
            stop a determined human with someone else&apos;s card, and no free system without a
            surveillance apparatus can. The wall&apos;s real immune system is you: five reports
            bury a post, and the mood of a thousand honest screams drowns one dishonest one.
          </p>
        </section>

        <div className="rounded-3xl border border-hairline bg-accent-wash p-6 text-center">
          <p className="text-[1.15rem] font-semibold">
            Say the thing. Name no one. Spare no detail. The wall can take it.
          </p>
        </div>

        <div className="flex flex-wrap gap-3.5 pt-1">
          <Link href="/colleges" className="btn btn-primary">
            Go to the wall
          </Link>
          <Link href="/privacy" className="btn btn-ghost">
            The privacy promise
          </Link>
        </div>
      </div>
    </article>
  );
}
