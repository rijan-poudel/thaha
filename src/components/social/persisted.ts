"use client";

import { useSyncExternalStore } from "react";
import { ME, type Flair, type Post, type Reply } from "@/lib/social/data";

/**
 * The demo's long-term memory. Everything the prototype would lose on
 * refresh — composed posts, replies, likes, saves, follows, reposts,
 * event interest, reports — lives in one versioned localStorage blob and
 * reaches React through useSyncExternalStore, exactly like prefs.ts: the
 * server snapshot is always null, so SSR renders the seed and the stored
 * state snaps in after mount without a hydration mismatch.
 *
 * Only USER-authored content is stored as drafts (content + flags, rebuilt
 * against the current persona at read time); seed posts stay in data.ts so
 * feed content updates with the module instead of being frozen by stale
 * localStorage. The first mutation seeds the blob from the interaction
 * defaults, so storage stays empty for visitors who never touch anything.
 */

const FLAIRS: readonly Flair[] = [
  "Review",
  "Question",
  "Advice",
  "Warning",
  "Campus Life",
];

export interface StoredPost {
  kind: "post";
  at: number;
  content: string;
  college: string;
  flair?: Flair;
  anonymous: boolean;
}

export interface StoredReply {
  kind: "reply";
  at: number;
  postId: string;
  parent?: string;
  content: string;
}

/** A scheduled piece of campus response to something this browser posted.
 * `pending` entries fire at `at`; landed ones have already become replies
 * (authored by the ORIGINAL voice — unlike StoredReply, which is always
 * rebuilt as ME, these carry their author with them). */
export interface StoredEngagement {
  at: number;
  postId: string;
  author: string;
  content: string;
}

export interface PersistedSocial {
  v: 1;
  posts: StoredPost[];
  replies: StoredReply[];
  likedPosts: string[];
  likedReplies: string[];
  savedPosts: string[];
  following: string[];
  interested: string[];
  reposted: string[];
  reported: string[];
  pending: StoredEngagement[];
  landed: StoredEngagement[];
}

const KEY = "thaha:social:v1";

/** Interaction defaults from the old useState seeds — the base a first
 * write starts from, and what renders while no blob exists. */
export function emptyPersistedSocial(): PersistedSocial {
  return {
    v: 1,
    posts: [],
    replies: [],
    likedPosts: [],
    likedReplies: [],
    savedPosts: [],
    following: ["pulchowk-campus"],
    interested: ["e2", "e4"],
    reposted: [],
    reported: [],
    pending: [],
    landed: [],
  };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parse(raw: string | null): PersistedSocial | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const blob = parsed as Record<string, unknown>;
    if (blob.v !== 1) return null;
    if (!isStringArray(blob.likedPosts ?? [])) return null;
    const post = (item: unknown): item is StoredPost => {
      if (typeof item !== "object" || item === null) return false;
      const p = item as Record<string, unknown>;
      return (
        p.kind === "post" &&
        typeof p.at === "number" &&
        typeof p.content === "string" &&
        typeof p.college === "string" &&
        typeof p.anonymous === "boolean" &&
        (p.flair === undefined || FLAIRS.includes(p.flair as Flair))
      );
    };
    const reply = (item: unknown): item is StoredReply => {
      if (typeof item !== "object" || item === null) return false;
      const r = item as Record<string, unknown>;
      return (
        r.kind === "reply" &&
        typeof r.at === "number" &&
        typeof r.postId === "string" &&
        typeof r.content === "string"
      );
    };
    const engagement = (item: unknown): item is StoredEngagement => {
      if (typeof item !== "object" || item === null) return false;
      const e = item as Record<string, unknown>;
      return (
        typeof e.at === "number" &&
        typeof e.postId === "string" &&
        typeof e.author === "string" &&
        typeof e.content === "string"
      );
    };
    if (!Array.isArray(blob.posts) || !blob.posts.every(post)) return null;
    if (!Array.isArray(blob.replies) || !blob.replies.every(reply)) return null;
    return {
      v: 1,
      posts: blob.posts as StoredPost[],
      replies: blob.replies as StoredReply[],
      likedPosts: blob.likedPosts as string[],
      likedReplies: (blob.likedReplies ?? []) as string[],
      savedPosts: (blob.savedPosts ?? []) as string[],
      following: (blob.following ?? []) as string[],
      interested: (blob.interested ?? []) as string[],
      reposted: (blob.reposted ?? []) as string[],
      reported: (blob.reported ?? []) as string[],
      pending: (Array.isArray(blob.pending) ? blob.pending : []).filter(engagement),
      landed: (Array.isArray(blob.landed) ? blob.landed : []).filter(engagement),
    };
  } catch {
    return null;
  }
}

function safeGet(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

// Single-slot cache keyed by the raw string — a fresh parse per call would
// loop useSyncExternalStore forever, same as prefs.ts.
let cache: { raw: string | null; parsed: PersistedSocial | null } | null = null;

function getSnapshot(): PersistedSocial | null {
  const raw = safeGet();
  if (cache && cache.raw === raw) return cache.parsed;
  cache = { raw, parsed: parse(raw) };
  return cache.parsed;
}

function getServerSnapshot(): PersistedSocial | null {
  return null;
}

function subscribe(callback: () => void) {
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(`thaha:${KEY}`, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(`thaha:${KEY}`, handler);
  };
}

export function usePersistedSocial(): PersistedSocial | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Immutably patch the blob and notify. No-op storage write in private mode
 * simply keeps the change session-local. */
export function updatePersistedSocial(
  patch: (prev: PersistedSocial) => PersistedSocial,
): void {
  const next = patch(getSnapshot() ?? emptyPersistedSocial());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private-mode storage failure: the state lives for this session.
  }
  window.dispatchEvent(new Event(`thaha:${KEY}`));
}

/** Wipe the blob — back to the seed defaults. The subscriber event makes
 * every surface re-render from seed immediately. */
export function resetPersistedSocial(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear in private mode.
  }
  window.dispatchEvent(new Event(`thaha:${KEY}`));
}

/** Remove one composed post — and everything that only existed relative
 * to it: its replies, its scheduled/landed campus responses, and its
 * interaction refs. Seed posts can't match (their ids don't carry the up
 * prefix), so seed content is untouchable. */
export function deletePersistedPost(id: string): void {
  updatePersistedSocial((prev) => ({
    ...prev,
    posts: prev.posts.filter((post) => `up${post.at}` !== id),
    replies: prev.replies.filter((reply) => reply.postId !== id),
    pending: prev.pending.filter((item) => item.postId !== id),
    landed: prev.landed.filter((item) => item.postId !== id),
    likedPosts: prev.likedPosts.filter((liked) => liked !== id),
    savedPosts: prev.savedPosts.filter((saved) => saved !== id),
    reposted: prev.reposted.filter((reposted) => reposted !== id),
  }));
}

/** Toggle an id inside one of the blob's string arrays. */
export function toggleInPersisted(
  field:
    | "likedPosts"
    | "likedReplies"
    | "savedPosts"
    | "following"
    | "interested"
    | "reposted"
    | "reported",
  id: string,
): void {
  updatePersistedSocial((prev) => {
    const list = prev[field];
    return {
      ...prev,
      [field]: list.includes(id)
        ? list.filter((item) => item !== id)
        : [...list, id],
    };
  });
}

function relativeTime(at: number): string {
  const seconds = Math.max(0, Math.floor((Date.now() - at) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return `${Math.floor(days / 7)}w`;
}

export function storedToPost(stored: StoredPost): Post {
  return {
    id: `up${stored.at}`,
    author: stored.anonymous ? "" : ME,
    college: stored.college,
    content: stored.content,
    timeAgo: relativeTime(stored.at),
    likes: 0,
    reposts: 0,
    flair: stored.flair,
    anonymous: stored.anonymous,
  };
}

export function storedToReply(stored: StoredReply): Reply {
  return {
    id: `ur${stored.at}`,
    postId: stored.postId,
    author: ME,
    parent: stored.parent,
    content: stored.content,
    timeAgo: relativeTime(stored.at),
    likes: 0,
  };
}

/** A campus voice's reply keeps its author — id namespace `oe` so it can
 * never collide with this persona's `ur` replies or seed `r` ids. */
export function engagementToReply(engagement: StoredEngagement): Reply {
  return {
    id: `oe${engagement.at}`,
    postId: engagement.postId,
    author: engagement.author,
    content: engagement.content,
    timeAgo: relativeTime(engagement.at),
    likes: 0,
  };
}
