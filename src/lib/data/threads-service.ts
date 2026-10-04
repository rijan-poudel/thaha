// ---------------------------------------------------------------------------
// Real (Supabase-backed) discussion pipeline — threads + replies.
//
// The write path the discussions UI was missing: rooms listed seed fiction
// only, and every "post" was browser-local theatre. Everything here follows
// the same contract as reviews-service (the other user-generated seam):
//
//   READ (public)        request-scoped client + RLS — approved content only,
//                        plus an author's own pending replies ("own reply")
//   WRITE (post)         request-scoped client + RLS — "insert own thread/reply"
//   MODERATE             role check HERE, in addition to the calling route's
//                        guard; the actor is always the resolved session
//
// Threads publish immediately (schema default 'approved' — same posture the
// seed rooms had). Replies land 'pending': visible to their author and to
// moderators, public after an admin pass (admin page → queue · replies).
// ---------------------------------------------------------------------------
import "server-only";
import { cache } from "react";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/session";
import { loggers } from "@/lib/observability/logger";
import { hasRole, type SessionUser } from "@/lib/auth/types";
import {
  realDataEnabled,
  resolveCollegeRef,
  authorsFor,
  UUID_RE,
} from "@/lib/data/reviews-service";
import type { ReviewAuthorRow } from "@/lib/supabase/types";
import type { Thread, Reply, ReviewerTier } from "@/lib/data/types";

interface ThreadRow {
  id: string;
  college_id: string | null;
  slug: string;
  title: string;
  body: string;
  author_id: string;
  tag: string | null;
  votes: number;
  moderation: string;
  is_demo: boolean;
  created_at: string;
}

export interface ReplyRow {
  id: string;
  thread_id: string;
  author_id: string;
  body: string;
  votes: number;
  moderation: string;
  created_at: string;
}

const THREAD_SELECT =
  "id, college_id, slug, title, body, author_id, tag, votes, moderation, is_demo, created_at";
const REPLY_SELECT = "id, thread_id, author_id, body, votes, moderation, created_at";

function relTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return iso.slice(0, 10);
}

function authorTier(a: ReviewAuthorRow | undefined): ReviewerTier {
  if (a?.verification === "verified_student") return "verified-current";
  if (a?.verification === "verified_alumni") return "verified-alumni";
  return "community";
}

function toThread(row: ThreadRow, author: ReviewAuthorRow | undefined, replies: Reply[]): Thread {
  return {
    id: row.id,
    collegeId: row.college_id ?? undefined,
    slug: row.slug,
    title: row.title,
    body: row.body,
    author: author?.display_name ?? author?.username ?? "student",
    tier: authorTier(author),
    time: relTime(row.created_at),
    votes: row.votes,
    replyCount: replies.length,
    tag: row.tag ?? "general",
    replies,
  };
}

function toReply(row: ReplyRow, author: ReviewAuthorRow | undefined): Reply {
  const tier = authorTier(author);
  return {
    id: row.id,
    author: author?.display_name ?? author?.username ?? "student",
    tier,
    time: relTime(row.created_at),
    body: row.body,
    votes: row.votes,
    ...(tier !== "community" ? { verified: true } : {}),
    ...(row.moderation !== "approved" ? { pending: true } : {}),
  };
}

/** College display meta for a live uuid/slug — used where seed lookups can't go. */
export const realCollegeMeta = cache(async (
  idOrSlug: string,
): Promise<{ id: string; slug: string; name: string; shortName: string } | null> => {
  if (!realDataEnabled() || !idOrSlug) return null;
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("colleges")
    .select("id, slug, name, short_name")
    .eq(UUID_RE.test(idOrSlug) ? "id" : "slug", idOrSlug)
    .maybeSingle();
  if (error) {
    loggers.db.error("college meta lookup failed", { code: error.code });
    return null;
  }
  const row = data as unknown as { id: string; slug: string; name: string; short_name: string } | null;
  return row ? { id: row.id, slug: row.slug, name: row.name, shortName: row.short_name } : null;
});

// ---------------------------------------------------------------------------
// public reads (RLS-backed)
// ---------------------------------------------------------------------------

/**
 * Live threads for a room. `collegeId` omitted/undefined → the global room;
 * otherwise threads tied to that college (seed slug or live uuid both accepted).
 */
export const getRealThreads = cache(async (collegeId?: string): Promise<Thread[]> => {
  if (!realDataEnabled()) return [];
  const supabase = await getSupabaseServerClient();

  let query = supabase
    .from("threads")
    .select(THREAD_SELECT)
    .eq("moderation", "approved")
    .eq("is_demo", false)
    .order("created_at", { ascending: false })
    .limit(30);

  if (collegeId) {
    const realId = await resolveCollegeRef(collegeId);
    if (!realId) return [];
    query = query.eq("college_id", realId);
  } else {
    query = query.is("college_id", null);
  }

  const { data, error } = await query;
  if (error) {
    loggers.db.error("thread list read failed", { code: error.code });
    return [];
  }
  const rows = (data ?? []) as unknown as ThreadRow[];
  if (!rows.length) return [];

  // One batched query for approved reply counts, not one per thread.
  const { data: replyRows, error: replyErr } = await supabase
    .from("thread_replies")
    .select("thread_id")
    .eq("moderation", "approved")
    .in("thread_id", rows.map((r) => r.id));
  if (replyErr) loggers.db.error("reply count read failed", { code: replyErr.code });
  const counts = new Map<string, number>();
  for (const rr of (replyRows ?? []) as { thread_id: string }[]) {
    counts.set(rr.thread_id, (counts.get(rr.thread_id) ?? 0) + 1);
  }

  const authors = await authorsFor(rows.map((r) => r.author_id));
  return rows.map((r) => {
    const t = toThread(r, authors.get(r.author_id), []);
    t.replyCount = counts.get(r.id) ?? 0;
    return t;
  });
});

/** One thread by live uuid, with replies (approved + the caller's own pending). */
export const getRealThread = cache(async (id: string): Promise<Thread | null> => {
  if (!realDataEnabled() || !UUID_RE.test(id)) return null;
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("threads")
    .select(THREAD_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    loggers.db.error("thread read failed", { code: error.code });
    return null;
  }
  const row = data as unknown as ThreadRow | null;
  if (!row || row.moderation !== "approved" || row.is_demo) return null;

  const replies = await getRealReplies(supabase, row.id);
  const authors = await authorsFor([row.author_id]);
  return toThread(row, authors.get(row.author_id), replies);
});

async function getRealReplies(
  supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>,
  threadId: string,
): Promise<Reply[]> {
  // RLS decides what this caller may see: approved for everyone, plus the
  // author's own pending replies ("own reply" policy, migration 0005).
  const { data, error } = await supabase
    .from("thread_replies")
    .select(REPLY_SELECT)
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true });
  if (error) {
    loggers.db.error("reply read failed", { code: error.code });
    return [];
  }
  const rows = (data ?? []) as unknown as ReplyRow[];
  if (!rows.length) return [];
  const authors = await authorsFor(rows.map((r) => r.author_id));
  return rows.map((r) => toReply(r, authors.get(r.author_id)));
}

// ---------------------------------------------------------------------------
// write path
// ---------------------------------------------------------------------------

const THREAD_TAGS = new Set([
  "general", "admissions", "fees", "exams", "attendance", "labs", "placements", "life",
]);

const THREAD_TITLE = z.string().trim().min(8).max(140);
const THREAD_BODY = z.string().trim().min(20).max(4000);
const REPLY_BODY = z.string().trim().min(2).max(2000);

export interface CreateThreadInput {
  collegeId?: string;
  title: string;
  body: string;
  tag?: string;
}

export type CreateThreadResult =
  | { ok: true; id: string }
  | { ok: false; code: "auth" | "invalid" | "unknown"; error: string };

function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "thread"
  );
}

export async function createThread(input: CreateThreadInput): Promise<CreateThreadResult> {
  if (!realDataEnabled()) {
    return { ok: false, code: "unknown", error: "Discussions are read-only until the datastore is connected." };
  }
  const user = await getSessionUser();
  if (!user) return { ok: false, code: "auth", error: "Sign in to start a discussion." };

  const title = THREAD_TITLE.safeParse(input.title);
  if (!title.success) {
    return { ok: false, code: "invalid", error: "Give the room a real question — 8 to 140 characters." };
  }
  const body = THREAD_BODY.safeParse(input.body);
  if (!body.success) {
    return { ok: false, code: "invalid", error: "Add substance — 20 to 4000 characters." };
  }
  const tag = input.tag && THREAD_TAGS.has(input.tag) ? input.tag : "general";

  // College rooms arrive as seed slugs from the page; threads.college_id is a
  // uuid FK — same bridge every write path uses.
  const collegeId = input.collegeId ? await resolveCollegeRef(input.collegeId) : null;
  if (input.collegeId && !collegeId) {
    return { ok: false, code: "invalid", error: "That college room isn't in the live file yet." };
  }

  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("threads")
    .insert({
      slug: `${slugify(title.data)}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.data,
      body: body.data,
      author_id: user.id,
      tag,
      college_id: collegeId,
      // Schema default is 'approved': rooms publish immediately, replies are
      // what wait for a moderation pass.
      moderation: "approved",
      is_demo: false,
    })
    .select("id")
    .single();

  if (error) {
    loggers.db.error("thread insert failed", { code: error.code });
    return { ok: false, code: "unknown", error: "The room didn't open. Try again in a moment." };
  }

  loggers.ingest.info("thread created", { threadId: data?.id, scope: collegeId ? "college" : "global" });
  revalidatePath("/discussions");
  if (collegeId) revalidatePath("/college/[slug]/discussions", "page");
  return { ok: true, id: (data?.id ?? "") as string };
}

export type PostReplyResult =
  | { ok: true; id: string }
  | { ok: false; code: "auth" | "invalid" | "unknown"; error: string };

export async function postReply(input: { threadId: string; body: string }): Promise<PostReplyResult> {
  if (!realDataEnabled()) {
    return { ok: false, code: "unknown", error: "Replies are read-only until the datastore is connected." };
  }
  const user = await getSessionUser();
  if (!user) return { ok: false, code: "auth", error: "Sign in to reply." };
  if (!UUID_RE.test(input.threadId)) {
    return { ok: false, code: "invalid", error: "That thread isn't in the live file." };
  }

  const body = REPLY_BODY.safeParse(input.body);
  if (!body.success) {
    return { ok: false, code: "invalid", error: "Say a little more — 2 to 2000 characters." };
  }

  const supabase = await getSupabaseServerClient();
  const { data: thread } = await supabase
    .from("threads")
    .select("id")
    .eq("id", input.threadId)
    .maybeSingle();
  if (!thread) return { ok: false, code: "invalid", error: "That thread is gone from the room." };

  // moderation defaults to 'pending' — the author sees it immediately, the
  // public sees it after the moderation pass.
  const { data, error } = await supabase
    .from("thread_replies")
    .insert({ thread_id: input.threadId, author_id: user.id, body: body.data })
    .select("id")
    .single();

  if (error) {
    loggers.db.error("reply insert failed", { code: error.code });
    return { ok: false, code: "unknown", error: "The reply didn't land. Try again in a moment." };
  }

  loggers.ingest.info("reply submitted", { threadId: input.threadId, status: "pending" });
  revalidatePath(`/discussions/${input.threadId}`);
  revalidatePath("/discussions");
  return { ok: true, id: (data?.id ?? "") as string };
}

// ---------------------------------------------------------------------------
// moderation (replies) — role check HERE as well as in the route; actor is
// always the resolved session. RLS backstop: "moderator moderate replies".
// ---------------------------------------------------------------------------

async function requireModerator(): Promise<
  { ok: true; supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>; user: SessionUser } | { ok: false; error: string }
> {
  if (!realDataEnabled()) return { ok: false, error: "Moderation is unavailable in this build." };
  const user = await getSessionUser();
  if (!user || !hasRole(user, "moderator")) {
    loggers.moderation.warn("unauthorized reply moderation attempt");
    return { ok: false, error: "Not allowed." };
  }
  return { ok: true, supabase: await getSupabaseServerClient(), user };
}

export async function getPendingReplies(): Promise<ReplyRow[]> {
  const actor = await requireModerator();
  if (!actor.ok) return [];
  const { supabase } = actor;
  const { data, error } = await supabase
    .from("thread_replies")
    .select(REPLY_SELECT)
    .eq("moderation", "pending")
    .order("created_at", { ascending: true })
    .limit(50);
  if (error) {
    loggers.db.error("pending replies read failed", { code: error.code });
    return [];
  }
  return (data ?? []) as unknown as ReplyRow[];
}

export type ReplyModerationAction = "approve" | "reject";

export async function setReplyModeration(
  replyId: string,
  action: ReplyModerationAction,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!UUID_RE.test(replyId)) return { ok: false, error: "That reply id isn't valid." };

  const actor = await requireModerator();
  if (!actor.ok) return { ok: false, error: actor.error };
  const { supabase } = actor;

  const next = action === "approve" ? "approved" : "rejected";
  const { data: row } = await supabase
    .from("thread_replies")
    .select("id, moderation, thread_id")
    .eq("id", replyId)
    .maybeSingle();
  const target = row as { id: string; moderation: string; thread_id: string } | null;
  if (!target) return { ok: false, error: "That reply is gone from the queue." };
  if (target.moderation === next) return { ok: false, error: "That reply is already in that state." };

  const { error } = await supabase.from("thread_replies").update({ moderation: next }).eq("id", replyId);
  if (error) {
    loggers.moderation.error("reply moderation failed", { code: error.code });
    return { ok: false, error: "The verdict could not be applied. Try again." };
  }

  loggers.moderation.info("reply moderation applied", { replyId, action, actor: actor.user.id });
  revalidatePath("/admin");
  revalidatePath(`/discussions/${target.thread_id}`);
  revalidatePath("/discussions");
  return { ok: true };
}
