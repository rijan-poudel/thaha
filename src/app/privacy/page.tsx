import type { Metadata } from "next";
import Link from "next/link";
import { storageMode } from "@/lib/store";

export const metadata: Metadata = {
  title: "privacy — what we collect (almost nothing)",
  description:
    "thaha stores your published post and nothing else. No accounts, no ID photos, no tracking. The full, short list.",
  alternates: { canonical: "/privacy" },
};

const NEVER = [
  "your name (there is no name field anywhere)",
  "your email or phone (there is no signup)",
  "your student ID photo (it never leaves your device — check the network tab)",
  "your student ID number (the scan reads the college name, nothing is extracted or kept)",
  "your IP address on disk (a rough per-network count lives in memory to slow spam, and dies when the server restarts)",
  "tracking cookies, pixels, fingerprinting, analytics (none exist)",
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-12 sm:px-6">
      <h1 className="display display-1">The privacy promise</h1>
      <p className="meta mt-2">Short, because there isn&apos;t much to disclose.</p>

      <div className="mt-10 space-y-10 text-[1.02rem] leading-relaxed">
        <section>
          <h2 className="display display-2">What we store</h2>
          <p className="mt-3">
            What you publish, and nothing attached to you: the text of your post, the mood you
            chose, the timestamp, and the felt/report counts. That&apos;s a public post —{" "}
            {storageMode() === "supabase"
              ? "stored on Supabase's free tier"
              : "held in the demo wall's memory"}
            . If Supabase is configured, it exists to hold published content; it never receives
            identity data because identity data never exists.
          </p>
        </section>

        <section>
          <h2 className="display display-2">What we never store</h2>
          <ul className="mt-4 space-y-2.5">
            {NEVER.map((line) => (
              <li key={line} className="flex items-start gap-3">
                <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="display display-2">The verification, precisely</h2>
          <p className="mt-3">
            When you verify, your ID photo is decoded in your browser. An OCR engine (loaded
            from a public CDN) reads it <em>in that tab</em>. We look for your college&apos;s
            name in the text. What crosses the network is exactly two numbers: a match score
            and how long the scan took. The image is then zeroed from memory.
          </p>
          <p className="mt-3">
            In return you get a signed token that contains: a version number, the college slug,
            a random ID generated at verification time, and an expiry (90 days). It lives in
            your browser&apos;s local storage. It cannot be traced back to you by us, because
            there is nothing on our side to trace it to. Burn it anytime from the{" "}
            <Link href="/verify" className="link-accent">
              verify page
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="display display-2">Moderation</h2>
          <p className="mt-3">
            Five reports bury a post automatically. Naming a private individual is the one
            thing the wall won&apos;t carry — rage at institutions, systems and prices; not at
            your classmate. Rate limits (five posts a day per proof) keep a bad afternoon from
            flooding the wall.
          </p>
        </section>

        <section>
          <h2 className="display display-2">The whole policy</h2>
          <div className="mt-4 rounded-3xl border border-hairline bg-accent-wash p-6 text-center">
            <p className="text-[1.15rem] font-semibold">We can&apos;t sell your data. We don&apos;t have any.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
