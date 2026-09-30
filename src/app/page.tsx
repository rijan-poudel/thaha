import type { Metadata } from "next";
import Link from "next/link";
import { COLLEGES, getCollege } from "@/lib/data/colleges";
import { listRants, collegeStats } from "@/lib/store";
import { RantScrap } from "@/components/rant-scrap";
import { Crawl, crawlItemsFrom } from "@/components/crawl";
import { Wall } from "@/components/wall";
import { ModeNote } from "@/components/mode-note";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// The wall is alive: always render the current state of the store.
export const dynamic = "force-dynamic";

// The hero card — the fee-hike post, the most-felt rant in the demo seed.
const HERO_RANT_ID = "demo-007";

const PROOF_STEPS = [
  {
    face: "fine" as const,
    step: "1",
    title: "Show the card — to your own phone",
    text: "A photo of your student ID is read by an OCR engine running in your browser. No upload. No server. The network tab will tell you we're not lying.",
  },
  {
    face: "done" as const,
    step: "2",
    title: "We burn it on read",
    text: "The moment the scan finishes, the image is zeroed from memory. All that survives is a score — one integer — and a signed proof that says “real student of this college” and nothing else.",
  },
  {
    face: "furious" as const,
    step: "3",
    title: "Say your thing",
    text: "Post it on your college's wall. No name, no handle, no follower count. Just the truth, stamped with a mood, felt by everyone who lived it.",
  },
];

export default async function Home() {
  const [allRants, stats] = await Promise.all([listRants(undefined, 60), collegeStats()]);
  const collegeNames = new Map(COLLEGES.map((c) => [c.slug, c.shortName]));
  const fresh = allRants.slice(0, 6);
  const heroRant = allRants.find((r) => r.id === HERO_RANT_ID) ?? allRants[0];
  const heroCollege = heroRant ? getCollege(heroRant.college) : undefined;
  const statsBySlug = new Map(stats.map((s) => [s.college, s]));
  const totalFelt = stats.reduce((sum, s) => sum + s.felt, 0);

  return (
    <>
      {/* ============================== hero ============================== */}
      <section className="overflow-hidden">
        <div className="mx-auto grid max-w-[1140px] items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pb-20 lg:pt-20">
          <div>
            <h1 className="display display-hero">
              The brochure
              <br />
              lied.{" "}
              <span className="hl is-lit whitespace-nowrap">We kept</span>
              <br />
              <span className="hl is-lit whitespace-nowrap">the receipts.</span>
            </h1>

            <p className="mt-6 max-w-[32rem] text-[1.1rem] leading-relaxed text-fg/85">
              thaha is an anonymous wall where <strong>verified</strong> Nepali students say
              what college is actually doing to them — the fees, the faculty, the four years
              the prospectus photoshopped. No accounts. No names. No ads. Your ID gets checked
              on <em>your</em> device and burned on read.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/colleges" className="btn btn-primary">
                Scream about yours
              </Link>
              <Link href="#fresh" className="btn btn-ghost">
                Read the wall first
              </Link>
            </div>
          </div>

          {heroRant && heroCollege && (
            <div className="mx-auto w-full max-w-[440px]">
              <RantScrap rant={heroRant} college={heroCollege} returnPath="/" />
              <p className="meta mt-3 text-center">
                one post from the demo wall — {totalFelt.toLocaleString("en-IN")} felt marks so far
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ============================== the crawl ============================== */}
      <Crawl items={crawlItemsFrom(allRants, collegeNames)} />

      {/* ============================== fresh off the wall ============================== */}
      <section id="fresh" className="mx-auto max-w-[1140px] scroll-mt-24 px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display display-1">Fresh off the wall</h2>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <ModeNote />
            <Link href="/colleges" className="link-accent text-[0.9rem]">
              every college wall →
            </Link>
          </div>
        </div>

        <Wall initialRants={fresh} colleges={COLLEGES} returnPath="/" />
      </section>

      {/* ============================== how proof works ============================== */}
      <section className="border-y border-hairline bg-dim">
        <div className="mx-auto max-w-[1140px] px-4 py-16 sm:px-6">
          <h2 className="display display-1 max-w-[18ch]">
            The gate is real. The baggage isn&apos;t.
          </h2>
          <p className="mt-3 max-w-[38rem] text-fg/80">
            Bots don&apos;t carry student cards. Marketers can&apos;t fake a mood. Here is the
            entire verification system — it fits in three steps and stores nothing.
          </p>

          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {PROOF_STEPS.map((s) => (
              <li key={s.step} className="card p-6">
                <span className="chip chip-accent !h-7 !w-7 !justify-center !p-0 !text-[0.82rem]" aria-hidden>
                  {s.step}
                </span>
                <h3 className="mt-4 text-[1.08rem] font-bold leading-snug">{s.title}</h3>
                <p className="mt-2 text-[0.93rem] leading-relaxed text-soft">{s.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10">
            <Link href="/verify" className="btn btn-primary">
              Get verified — about 40 seconds
            </Link>
          </div>
        </div>
      </section>

      {/* ============================== colleges list ============================== */}
      <section className="mx-auto max-w-[1140px] px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display display-1">Pick your poison</h2>
          <Link href="/colleges" className="link-accent text-[0.9rem]">
            the full list →
          </Link>
        </div>
        <ul className="mt-8 space-y-2.5">
          {COLLEGES.slice(0, 4).map((c) => {
            const s = statsBySlug.get(c.slug);
            return (
              <li key={c.slug}>
                <Link
                  href={`/colleges/${c.slug}`}
                  className="card flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 !rounded-2xl px-5 py-4 no-underline transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]"
                >
                  <span className="text-[1.15rem] font-bold tracking-[-0.01em]">{c.name}</span>
                  <span className="meta">
                    {c.city} · {c.university} · est. {c.established}
                  </span>
                  <span className="meta">
                    {s?.count ?? 0} posts · {s?.felt ?? 0} felt
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ============================== manifesto teaser ============================== */}
      <section className="mx-auto max-w-[1140px] px-4 pb-4 sm:px-6">
        <div className="rounded-[20px] border border-hairline bg-accent-wash px-6 py-14 text-center sm:px-12">
          <p className="display display-1 mx-auto max-w-[24ch]">
            Run by nobody. Owned by nobody. Paid for by nobody.
          </p>
          <p className="mx-auto mt-5 max-w-[36rem] text-fg/80">
            No consultancies. No sponsored rankings. No “featured colleges.” The only voice on
            this wall belongs to students who were angry enough to get verified and calm
            enough to type it out.
          </p>
          <Link href="/manifesto" className="btn btn-primary mt-8">
            Read the manifesto
          </Link>
        </div>
      </section>
    </>
  );
}
