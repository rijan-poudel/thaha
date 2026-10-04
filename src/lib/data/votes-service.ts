// ---------------------------------------------------------------------------
// Real (Supabase-backed) helpful votes.
//
// The UI used to increment vote counts in browser state — pure theatre. Votes
// now land in the `votes` table (RLS: insert/delete own vote, read own vote),
// and migration 0005's trigger maintains the tallies they exist for:
// reviews.helpful_count, threads.votes, thread_replies.votes.
//
// Toggle semantics: casting again removes the vote. The count returned is read
// back from the target row after the trigger runs — never optimistic math.
// ---------------------------------------------------------------------------
import "server-only";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/session";
import { realDataEnabled, UUID_RE } from "@/lib/data/reviews-service";
import { loggers } from "@/lib/observability/logger";

export type VoteTarget = "review" | "thread" | "reply";

export type VoteResult =
  | { ok: true; voted: boolean; count: number }
  | { ok: false; code: "auth" | "invalid" | "unknown"; error: string };

type Supabase = Awaited<ReturnType<typeof getSupabaseServerClient>>;

async function readTally(supabase: Supabase, target: VoteTarget, targetId: string): Promise<number> {
  const table = target === "review" ? "reviews" : target === "thread" ? "threads" : "thread_replies";
  const column = target === "review" ? "helpful_count" : "votes";
  const { data, error } = await supabase.from(table).select(column).eq("id", targetId).maybeSingle();
  if (error) {
    loggers.votes.error("tally read failed", { code: error.code });
    return 0;
  }
  const row = data as Record<string, number> | null;
  return row?.[column] ?? 0;
}

export async function castVote(target: VoteTarget, targetId: string): Promise<VoteResult> {
  if (!realDataEnabled()) {
    return { ok: false, code: "unknown", error: "Voting goes live once the datastore is connected." };
  }
  const user = await getSessionUser();
  if (!user) return { ok: false, code: "auth", error: "Sign in to vote." };
  if (!UUID_RE.test(targetId)) {
    return { ok: false, code: "invalid", error: "That target isn't in the live file." };
  }

  const supabase = await getSupabaseServerClient();

  // Toggle: an existing own vote is removed, otherwise a +1 is filed.
  const { data: existing, error: selErr } = await supabase
    .from("votes")
    .select("id")
    .eq("user_id", user.id)
    .eq("target_kind", target)
    .eq("target_id", targetId)
    .maybeSingle();
  if (selErr) {
    loggers.votes.error("vote lookup failed", { code: selErr.code });
    return { ok: false, code: "unknown", error: "Your vote didn't register. Try again." };
  }

  if (existing) {
    const { error: delErr } = await supabase.from("votes").delete().eq("id", (existing as { id: string }).id);
    if (delErr) {
      // A 0004 guard raises here if the voter is the content's author trying
      // to self-tally — the generic message is correct for every cause.
      loggers.votes.error("vote removal failed", { code: delErr.code });
      return { ok: false, code: "unknown", error: "Your vote didn't register. Try again." };
    }
  } else {
    const { error: insErr } = await supabase
      .from("votes")
      .insert({ user_id: user.id, target_kind: target, target_id: targetId, weight: 1 });
    if (insErr) {
      loggers.votes.error("vote insert failed", { code: insErr.code });
      return { ok: false, code: "unknown", error: "Your vote didn't register. Try again." };
    }
  }

  const count = await readTally(supabase, target, targetId);
  loggers.votes.info(existing ? "vote removed" : "vote cast", { target, targetId });
  return { ok: true, voted: !existing, count };
}
