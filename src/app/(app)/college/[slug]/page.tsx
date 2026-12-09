import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CollegeBriefing,
  CollegeEvents,
  CollegeHero,
  CollegePosts,
} from "@/components/social/screens";
import {
  EVENTS,
  collegeBriefing,
  collegeBySlug,
  postsForCollege,
} from "@/lib/social/data";

export async function generateMetadata({
  params,
}: PageProps<"/college/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const college = collegeBySlug(slug);
  if (!college) return {};
  return {
    title: college.name,
    description: `Portfolio demo for ${college.name} with fictional sample posts and reviews.`,
  };
}

export default async function CollegePage({
  params,
}: PageProps<"/college/[slug]">) {
  const { slug } = await params;
  const college = collegeBySlug(slug);
  if (!college) notFound();

  // The briefing digests the seed catalog server-side; the post list is a
  // client section so posts composed in this browser join the conversation.
  const seedPosts = postsForCollege(slug);
  const briefing = collegeBriefing(slug);
  const collegeEvents = EVENTS.filter((event) => event.college === slug);

  return (
    <section className="feedSurface">
      <div className="padTop">
        <CollegeHero college={college} postCount={seedPosts.length} />
      </div>
      <CollegeBriefing
        items={briefing}
        total={seedPosts.length}
        collegeSlug={slug}
      />
      <CollegeEvents events={collegeEvents} />
      <CollegePosts slug={slug} seedPosts={seedPosts} />
    </section>
  );
}
