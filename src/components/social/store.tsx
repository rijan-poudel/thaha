"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import {
  EVENTS,
  ME,
  POSTS,
  REPLIES,
  type CampusEvent,
  type Flair,
  type Post,
  type Reply,
} from "@/lib/social/data";

/**
 * The client store — every bit of prototype interactivity lives here:
 * likes, reposts, saves, follows, replies, event interest, reports, the
 * compose modal and the active trend tag. Seeded from the data module on
 * mount. Threads open by navigation (intercepted into a modal on feed
 * surfaces), so thread state lives in the URL, not here.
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

interface SocialStore {
  posts: Post[];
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

  togglePostLike: (id: string) => void;
  toggleReplyLike: (id: string) => void;
  toggleSave: (id: string) => void;
  toggleFollow: (slug: string) => void;
  toggleRepost: (id: string) => void;
  toggleInterested: (id: string) => void;
  markReported: (id: string) => void;
  setActiveTag: (tag: string | null) => void;
  addReply: (postId: string, content: string, parent?: string) => void;
  openCompose: (college?: string | null) => void;
  closeCompose: () => void;
  submitPost: (draft: ComposeDraft) => void;
  pushToast: (message: string) => void;
}

const SocialContext = createContext<SocialStore | null>(null);

export function SocialProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>(POSTS);
  const [replies, setReplies] = useState<Reply[]>(REPLIES);
  const [events] = useState<CampusEvent[]>(EVENTS);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [likedReplies, setLikedReplies] = useState<Set<string>>(new Set());
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());
  const [reposted, setReposted] = useState<Set<string>>(new Set());
  const [following, setFollowing] = useState<Set<string>>(
    new Set(["pulchowk-campus"]),
  );
  const [interested, setInterested] = useState<Set<string>>(
    new Set(["e2", "e4"]),
  );
  const [reportedIds, setReportedIds] = useState<Set<string>>(new Set());
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeCollege, setComposeCollege] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toggleInSet = (
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    id: string,
  ) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePostLike = useCallback(
    (id: string) => toggleInSet(setLikedPosts, id),
    [],
  );
  const toggleReplyLike = useCallback(
    (id: string) => toggleInSet(setLikedReplies, id),
    [],
  );
  const toggleSave = useCallback((id: string) => toggleInSet(setSavedPosts, id), []);
  const toggleFollow = useCallback(
    (slug: string) => toggleInSet(setFollowing, slug),
    [],
  );
  const toggleRepost = useCallback((id: string) => toggleInSet(setReposted, id), []);
  const toggleInterested = useCallback(
    (id: string) => toggleInSet(setInterested, id),
    [],
  );

  // Reporting is one-way: a reported post stays flagged for this session.
  const markReported = useCallback((id: string) => {
    setReportedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const setActiveTagSafe = useCallback((tag: string | null) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
  }, []);

  const addReply = useCallback(
    (postId: string, content: string, parent?: string) => {
      const id = `ur${Date.now()}`;
      setReplies((prev) => [
        ...prev,
        {
          id,
          postId,
          author: ME,
          parent,
          content,
          timeAgo: "Just now",
          likes: 0,
        },
      ]);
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

  const submitPost = useCallback((draft: ComposeDraft) => {
    const id = `up${Date.now()}`;
    setPosts((prev) => [
      {
        id,
        author: draft.anonymous ? "" : ME,
        college: draft.college,
        content: draft.content,
        timeAgo: "Just now",
        likes: 0,
        reposts: 0,
        flair: draft.flair,
        anonymous: draft.anonymous,
      },
      ...prev,
    ]);
    setComposeOpen(false);
  }, []);

  const value = useMemo<SocialStore>(
    () => ({
      posts,
      replies,
      events,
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
      togglePostLike,
      toggleReplyLike,
      toggleSave,
      toggleFollow,
      toggleRepost,
      toggleInterested,
      markReported,
      setActiveTag: setActiveTagSafe,
      addReply,
      openCompose,
      closeCompose,
      submitPost,
      pushToast,
    }),
    [
      posts,
      replies,
      events,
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
      togglePostLike,
      toggleReplyLike,
      toggleSave,
      toggleFollow,
      toggleRepost,
      toggleInterested,
      markReported,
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
