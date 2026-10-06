import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StoreThreadPage, ThreadView } from "@/components/social/thread";
import { feedPostById } from "@/lib/social/data";

export async function generateMetadata({
  params,
}: PageProps<"/post/[id]">): Promise<Metadata> {
  const { id } = await params;
  const post = feedPostById(id);
  if (!post) return { title: "Thread" };
  return {
    title: post.text.length > 48 ? `${post.text.slice(0, 48)}…` : post.text,
    description: `${post.name} on ${post.collegeName} · Campus Nepal`,
  };
}

export default async function PostPage({ params }: PageProps<"/post/[id]">) {
  const { id } = await params;
  const post = feedPostById(id);

  return (
    <>
      <Link href="/" className="threadBack">
        <ArrowLeft size={15} /> Back to the feed
      </Link>
      {post ? (
        <section className="threadPage">
          <ThreadView post={post} />
        </section>
      ) : (
        // Not in the seed catalog: a post composed in this browser (or one
        // that was deleted). The client store decides which — never a 404.
        <StoreThreadPage id={id} />
      )}
    </>
  );
}
