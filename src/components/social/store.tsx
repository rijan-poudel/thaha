"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import {
  EVENTS,
  POSTS,
  REPLIES,
  type CampusEvent,
  type Flair,
  type Post,
  type Reply,
} from "@/lib/social/data";
import {
  deletePersistedPost,
  engagementToReply,
  storedToPost,
  storedToReply,
  toggleInPersisted,
  updatePersistedSocial,
  usePersistedSocial,
} from "./persisted";
import { makeEngagements } from "./engagement";
import { studentByUsername } from "@/lib/social/data";

/**
 * The client store — every bit of prototype interactivity lives here:
 * likes, reposts, saves, follows, replies, event interest, reports, the
 * compose modal and the active trend tag. Persisted slices (posts, replies
 * and every interaction set) derive from the localStorage blob in
 * persisted.ts, so they survive a refresh; only ephemeral UI state — the
 * compose modal, the active tag, toasts — stays in React state. Threads
 * open by navigation (intercepted into a modal on feed surfaces), so
 * thread state lives in the URL, not here.
 */

export interface ComposeDraft {
  content: string;
  college: string;
  flair?: Flair;
  anonymous: boolean;
}

export interface Toast {
  id: number;
  message: string;
}

/** Real signed-in user resolved on the server, or null in the demo persona. */
export interface SessionInfo {
  displayName: string;
  email: string;
}

interface SocialStore {
  /** Every post — user-composed first, then the seed. */
  posts: Post[];
  /** Only what this browser composed (the seed posts are NOT here). */
  userPosts: Post[];
  replies: Reply[];
  events: CampusEvent[];
  likedPosts: Set<string>;
  likedReplies: Set<string>;
  savedPosts: Set<string>;
  following: Set<string>;
  interested: Set<string>;
  reposted: Set<string>;
  reportedIds: Set<string>;
  activeTag: string | null;
  composeOpen: boolean;
  composeCollege: string | null;
  toasts: Toast[];
  session: SessionInfo | null;

  togglePostLike: (id: string) => void;
  toggleReplyLike: (id: string) => void;
  toggleSave: (id: string) => void;
  toggleFollow: (slug: string) => void;
  toggleRepost: (id: string) => void;
  toggleInterested: (id: string) => void;
  markReported: (id: string) => void;
  deletePost: (id: string) => void;
  setActiveTag: (tag: string | null) => void;
  addReply: (postId: string, content: string, parent?: string) => void;
  openCompose: (college?: string | null) => void;
  closeCompose: () => void;
  submitPost: (draft: ComposeDraft) => void;
  pushToast: (message: string) => void;
}

const SocialContext = createContext<SocialStore | null>(null);

export function SocialProvider({
  children,
  session = null,
}: {
  children: ReactNode;
  session?: SessionInfo | null;
}) {
  const persisted = usePersistedSocial();
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeCollege, setComposeCollege] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // User content is stored as drafts and rebuilt against the current
  // persona; seed content always comes fresh from the data module. The
  // campus's own responses to your posts land through engagementToReply —
  // they keep their real author, unlike your replies (always ME).
  const userPosts = useMemo<Post[]>(
    () => (persisted?.posts ?? []).map(storedToPost),
    [persisted],
  );
  const posts = useMemo<Post[]>(() => [...userPosts, ...POSTS], [userPosts]);
  const replies = useMemo<Reply[]>(
    () => [
      ...(persisted?.replies ?? []).map(storedToReply),
      ...(persisted?.landed ?? []).map(engagementToReply),
      ...REPLIES,
    ],
    [persisted],
  );

  const likedPosts = useMemo(
    () => new Set(persisted?.likedPosts ?? []),
    [persisted],
  );
  const likedReplies = useMemo(
    () => new Set(persisted?.likedReplies ?? []),
    [persisted],
  );
  const savedPosts = useMemo(
    () => new Set(persisted?.savedPosts ?? []),
    [persisted],
  );
  const following = useMemo(
    () => new Set(persisted?.following ?? ["pulchowk-campus"]),
    [persisted],
  );
  const interested = useMemo(
    () => new Set(persisted?.interested ?? ["e2", "e4"]),
    [persisted],
  );
  const reposted = useMemo(
    () => new Set(persisted?.reposted ?? []),
    [persisted],
  );
  // Reporting is one-way: a reported post stays flagged.
  const reportedIds = useMemo(
    () => new Set(persisted?.reported ?? []),
    [persisted],
  );

  const togglePostLike = useCallback(
    (id: string) => toggleInPersisted("likedPosts", id),
    [],
  );
  const toggleReplyLike = useCallback(
    (id: string) => toggleInPersisted("likedReplies", id),
    [],
  );
  const toggleSave = useCallback(
    (id: string) => toggleInPersisted("savedPosts", id),
    [],
  );
  const toggleFollow = useCallback(
    (slug: string) => toggleInPersisted("following", slug),
    [],
  );
  const toggleRepost = useCallback(
    (id: string) => toggleInPersisted("reposted", id),
    [],
  );
  const toggleInterested = useCallback(
    (id: string) => toggleInPersisted("interested", id),
    [],
  );
  const markReported = useCallback(
    (id: string) =>
      updatePersistedSocial((prev) =>
        prev.reported.includes(id)
          ? prev
          : { ...prev, reported: [...prev.reported, id] },
      ),
    [],
  );
  const deletePost = useCallback(
    (id: string) => deletePersistedPost(id),
    [],
  );

  const setActiveTagSafe = useCallback((tag: string | null) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
  }, []);

  const addReply = useCallback(
    (postId: string, content: string, parent?: string) => {
      updatePersistedSocial((prev) => ({
        ...prev,
        replies: [
          ...prev.replies,
          {
            kind: "reply" as const,
            at: Date.now(),
            postId,
            parent,
            content,
          },
        ],
      }));
    },
    [],
  );

  const openCompose = useCallback((college?: string | null) => {
    setComposeCollege(college ?? null);
    setComposeOpen(true);
  }, []);
  const closeCompose = useCallback(() => setComposeOpen(false), []);

  // Toasts spring in over everything and clear themselves up; the timer
  // lives here so callers can fire-and-forget.
  const pushToast = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 2400);
  }, []);

  const submitPost = useCallback(
    (draft: ComposeDraft) => {
      const at = Date.now();
      const id = `up${at}`;
      updatePersistedSocial((prev) => ({
        ...prev,
        posts: [
          ...prev.posts,
          {
            kind: "post" as const,
            at,
            content: draft.content,
            college: draft.college,
            flair: draft.flair,
            anonymous: draft.anonymous,
          },
        ],
        // The wall answers: schedule the campus's response. The timings
        // ride in the blob, so a refresh mid-wait doesn't swallow them.
        pending: [...prev.pending, ...makeEngagements(id, draft.college, draft.flair)],
      }));
      setComposeOpen(false);
    },
    [],
  );

  // The living campus: due engagements become replies from their own
  // voice and a toast carries the news. The interval is cheap and catches
  // items that came due while the tab slept. Responses to a post that was
  // deleted while pending are dropped silently — nothing to notify about.
  useEffect(() => {
    if (!persisted || persisted.pending.length === 0) return;
    const timer = setInterval(() => {
      const due = persisted.pending.filter((item) => item.at <= Date.now());
      if (due.length === 0) return;
      const dueSet = new Set(due);
      const known = new Set(persisted.posts.map((post) => `up${post.at}`));
      const landable = due.filter((item) => known.has(item.postId));
      updatePersistedSocial((prev) => ({
        ...prev,
        pending: prev.pending.filter((item) => !dueSet.has(item)),
        landed: [...prev.landed, ...landable],
      }));
      for (const item of landable) {
        const name = studentByUsername(item.author)?.name ?? item.author;
        pushToast(`${name} replied to your post`);
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [persisted, pushToast]);

  const value = useMemo<SocialStore>(
    () => ({
      posts,
      userPosts,
      replies,
      events: EVENTS,
      likedPosts,
      likedReplies,
      savedPosts,
      following,
      interested,
      reposted,
      reportedIds,
      activeTag,
      composeOpen,
      composeCollege,
      toasts,
      session,
      togglePostLike,
      toggleReplyLike,
      toggleSave,
      toggleFollow,
      toggleRepost,
      toggleInterested,
      markReported,
      deletePost,
      setActiveTag: setActiveTagSafe,
      addReply,
      openCompose,
      closeCompose,
      submitPost,
      pushToast,
    }),
    [
      posts,
      userPosts,
      replies,
      likedPosts,
      likedReplies,
      savedPosts,
      following,
      interested,
      reposted,
      reportedIds,
      activeTag,
      composeOpen,
      composeCollege,
      toasts,
      session,
      togglePostLike,
      toggleReplyLike,
      toggleSave,
      toggleFollow,
      toggleRepost,
      toggleInterested,
      markReported,
      deletePost,
      setActiveTagSafe,
      addReply,
      openCompose,
      closeCompose,
      submitPost,
      pushToast,
    ],
  );

  return (
    <MotionConfig reducedMotion="user">
      <SocialContext.Provider value={value}>{children}</SocialContext.Provider>
    </MotionConfig>
  );
}

export function useSocial(): SocialStore {
  const ctx = useContext(SocialContext);
  if (!ctx) throw new Error("useSocial must be used inside <SocialProvider>");
  return ctx;
}
