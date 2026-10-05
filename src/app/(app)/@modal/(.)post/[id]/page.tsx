import { InterceptedThread, StoreThread } from "@/components/social/thread";
import { feedPostById } from "@/lib/social/data";

/**
 * Soft-navigated /post/[id] lands here — the thread floats over the feed
 * surface the user came from. Hard loads and refreshes use the real page.
 * Posts composed in this browser aren't in the server's seed data, so a
 * missed lookup defers to the client store instead of 404-ing.
 */
export default async function InterceptedPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = feedPostById(id);
  if (!post) return <StoreThread id={id} />;
  return <InterceptedThread post={post} />;
}
