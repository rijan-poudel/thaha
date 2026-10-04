import { notFound } from "next/navigation";
import { InterceptedThread } from "@/components/social/thread";
import { feedPostById } from "@/lib/social/data";

/**
 * Soft-navigated /post/[id] lands here — the thread floats over the feed
 * surface the user came from. Hard loads and refreshes use the real page.
 */
export default async function InterceptedPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = feedPostById(id);
  if (!post) notFound();
  return <InterceptedThread post={post} />;
}
