"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  CalendarDays,
  Check,
  Copy,
  Flag,
  Ghost,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Send,
  Share2,
  Trash2,
} from "lucide-react";
import { CountUp, LikeWrap, SPRING } from "./motion";
import { PersonAvatar } from "./avatar";
import { useSocial } from "./store";
import type { FeedPost } from "@/lib/social/data";
import Link from "next/link";

function VerifiedBadge() {
  return (
    <span className="verified" title="Verified student">
      <Check size={7} strokeWidth={3.5} />
    </span>
  );
}

export function PostAvatar({
  post,
  small,
  size: sizeProp,
}: {
  post: FeedPost;
  small?: boolean;
  size?: number;
}) {
  const size = sizeProp ?? (small ? 28 : 32);
  // Anonymity is semantic — the ghost stays. Everyone else gets their
  // photo, or their seeded bloom (see BLOOM_FOR_EVERYONE).
  if (post.anonymous) {
    return (
      <span className="ghostAvatar" title="Anonymous">
        <Ghost size={17} />
      </span>
    );
  }
  return (
    <PersonAvatar
      seed={post.handle}
      src={post.avatar}
      size={size}
      className={small ? "avatar avatarSmall" : "avatar"}
    />
  );
}

async function copyPostLink(id: string): Promise<boolean> {
  const url = `${window.location.origin}/post/${id}`;
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      return true;
    } catch {
      return false;
    } finally {
      ta.remove();
    }
  }
}

async function sharePost(post: FeedPost): Promise<"shared" | "copied" | "failed"> {
  const url = `${window.location.origin}/post/${post.id}`;
  const text = `${post.name} on Campus Nepal: “${post.text.slice(0, 80)}${post.text.length > 80 ? "…" : ""}”`;
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "Campus Nepal", text, url });
      return "shared";
    } catch (err) {
      // The user closing the share sheet isn't a failure.
      if ((err as Error | null)?.name === "AbortError") return "shared";
    }
  }
  return (await copyPostLink(post.id)) ? "copied" : "failed";
}

/**
 * One post in the feed — the DESIGN.md post card: flat on the feed column,
 * 1px divider, 40px avatar, 15px/600 username, four-icon engagement bar.
 * Opening a thread is always navigation to /post/[id]; on feed surfaces the
 * route is intercepted and rendered as a modal over the current page.
 * Save and report live in the ⋯ menu so the bar stays four icons wide.
 */
export function PostItem({ post, index = 0 }: { post: FeedPost; index?: number }) {
  const router = useRouter();
  const {
    likedPosts,
    reposted,
    savedPosts,
    reportedIds,
    togglePostLike,
    toggleRepost,
    toggleSave,
    markReported,
    deletePost,
    pushToast,
  } = useSocial();

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const liked = likedPosts.has(post.id);
  const repostedThis = reposted.has(post.id);
  const saved = savedPosts.has(post.id);
  const reported = reportedIds.has(post.id);
  const open = () => router.push(`/post/${post.id}`);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
        setConfirmingDelete(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setConfirmingDelete(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => () => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
  }, []);

  // The toast is the visible feedback; `flash` only drives the share
  // icon's check swap while the clipboard write is fresh.
  const flashMessage = useCallback(
    (message: string) => {
      setFlash(message);
      if (flashTimer.current) clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(null), 1800);
      pushToast(message);
    },
    [pushToast],
  );

  const onCopy = async () => {
    setMenuOpen(false);
    if (await copyPostLink(post.id)) flashMessage("Link copied to clipboard");
  };

  const onShare = async () => {
    setMenuOpen(false);
    const result = await sharePost(post);
    if (result === "copied") flashMessage("Link copied to clipboard");
  };

  const onSave = () => {
    setMenuOpen(false);
    toggleSave(post.id);
    flashMessage(saved ? "Removed from saved" : "Saved — find it on your profile");
  };

  const onReport = () => {
    setMenuOpen(false);
    markReported(post.id);
    flashMessage("Reported — moderators will take a look");
  };

  // Only posts composed in this browser can be deleted (seed content is
  // the catalog, not the user's — seed ids never carry the up prefix).
  // Anonymous ones count too: they were still composed here, the ghost
  // only hides the name. Two-step inside the menu: the first click asks,
  // the second does it.
  const deletable = post.id.startsWith("up");
  const onDelete = () => {
    setMenuOpen(false);
    setConfirmingDelete(false);
    deletePost(post.id);
    flashMessage("Post deleted");
  };

  // Entrance is a CSS animation, not framer: content must never depend on
  // JS frames to become visible (throttled tabs froze posts at opacity 0).
  // `backwards` fill holds the from-state during the stagger delay.
  return (
    <article
      className="post"
      style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}
    >
      <div className="postGrid">
        <PostAvatar post={post} />
        <div className="postMain">
          <div className="postHeader">
            <div className="identity">
              <span className="displayName">{post.name}</span>
              {post.verified && <VerifiedBadge />}
              <span className="handle">@{post.handle}</span>
              <span className="dot">·</span>
              <span className="timestamp">{post.time}</span>
            </div>
            <div className="moreWrap" ref={menuRef}>
              <button
                className="iconButton moreButton"
                aria-label="More options"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <MoreHorizontal size={20} />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    className="moreMenu"
                    role="menu"
                    aria-label="Post options"
                    initial={{ opacity: 0, scale: 0.92, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.1, ease: "easeIn" } }}
                    transition={SPRING}
                  >
                    <button role="menuitem" onClick={onSave}>
                      <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
                      {saved ? "Remove from saved" : "Save post"}
                    </button>
                    <button role="menuitem" onClick={onCopy}>
                      <Copy size={16} /> Copy link
                    </button>
                    <button role="menuitem" onClick={onShare}>
                      <Share2 size={16} /> Share post
                    </button>
                    <button role="menuitem" onClick={onReport} disabled={reported} className={reported ? "menuDone" : ""}>
                      {reported ? <Check size={16} /> : <Flag size={16} />}
                      {reported ? "Reported" : "Report post"}
                    </button>
                    {deletable && (
                      confirmingDelete ? (
                        <>
                          <button role="menuitem" onClick={onDelete}>
                            <Trash2 size={16} /> Really delete
                          </button>
                          <button role="menuitem" onClick={() => setConfirmingDelete(false)}>
                            Keep it
                          </button>
                        </>
                      ) : (
                        <button role="menuitem" onClick={() => setConfirmingDelete(true)}>
                          <Trash2 size={16} /> Delete post
                        </button>
                      )
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="collegeLine">
            <Link href={`/college/${post.collegeSlug}`}>
              <span>{post.collegeName}</span>
              <span className="dot">·</span>
              <span>{post.location}</span>
            </Link>
            {post.flair && <span className="flair">{post.flair}</span>}
            {post.anonymous && <span className="unverified">anonymous · unverified</span>}
          </div>

          <button className="postText" onClick={open}>
            {post.text}
          </button>

          {post.eventTitle && post.eventId && (
            <Link href={`/events#${post.eventId}`} className="eventLink">
              <CalendarDays size={14} /> {post.eventTitle} · {post.eventDate}
            </Link>
          )}

          <div className="actions">
            <button
              className={liked ? "action liked" : "action"}
              onClick={() => togglePostLike(post.id)}
              aria-label={liked ? "Unlike" : "Like"}
              aria-pressed={liked}
            >
              <LikeWrap liked={liked}>
                <Heart size={20} fill={liked ? "currentColor" : "none"} />
              </LikeWrap>
              <CountUp className="count" value={post.likes + (liked ? 1 : 0)} />
            </button>
            <button className="action" onClick={open} aria-label="Reply">
              <MessageCircle size={20} />
              <span>{post.replies}</span>
            </button>
            <button
              className={repostedThis ? "action reposted" : "action"}
              onClick={() => toggleRepost(post.id)}
              aria-label={repostedThis ? "Undo repost" : "Repost"}
              aria-pressed={repostedThis}
            >
              <motion.span
                key={repostedThis ? "on" : "off"}
                style={{ display: "inline-grid", placeItems: "center" }}
                initial={repostedThis ? { rotate: -120, scale: 0.7 } : false}
                animate={{ rotate: 0, scale: 1 }}
                transition={SPRING}
              >
                <Repeat2 size={20} />
              </motion.span>
              <CountUp className="count" value={post.reposts + (repostedThis ? 1 : 0)} />
            </button>
            <button
              className="action share"
              onClick={onShare}
              aria-label="Share"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={flash === "Link copied to clipboard" ? "check" : "send"}
                  style={{ display: "inline-grid", placeItems: "center" }}
                  initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.4, opacity: 0, rotate: 30 }}
                  transition={{ duration: 0.12, ease: "easeOut" }}
                >
                  {flash === "Link copied to clipboard" ? <Check size={20} /> : <Send size={20} />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
