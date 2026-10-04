import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostItem } from "@/components/social/post";
import { CollegeBriefing, CollegeHero } from "@/components/social/screens";
import {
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
    description: college.about,
  };
}

export default async function CollegePage({
  params,
}: PageProps<"/college/[slug]">) {
  const { slug } = await params;
  const college = collegeBySlug(slug);
  if (!college) notFound();

  const posts = postsForCollege(slug);
  const briefing = collegeBriefing(slug);

  return (
    <section className="feedSurface">
      <div className="padTop">
        <CollegeHero college={college} postCount={posts.length} />
      </div>
      <CollegeBriefing
        items={briefing}
        total={posts.length}
        collegeSlug={slug}
      />
      {posts.length === 0 ? (
        <div className="emptyState">
          <strong>Nothing from this campus yet</strong>
          <span>Be the first to review it — the juniors are waiting.</span>
        </div>
      ) : (
        <div className="postsList flush">
          {posts.map((post) => (
            <PostItem key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}
