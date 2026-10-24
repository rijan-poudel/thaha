"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Heart, MessageCircle, Repeat2, Send, X } from "lucide-react";
import { CountUp, LikeWrap, RISE, SPRING } from "./motion";
import { PersonAvatar } from "./avatar";
import { useSocial } from "./store";
import { useModalBehavior } from "./modal";
import { PostAvatar } from "./post";
import { ME, resolvePost, resolveReply, type FeedPost } from "@/lib/social/data";

/**
 * A thread: the original post with live counts, the reply composer, and
 * the replies underneath. Rendered by /post/[id] on direct loads and by
 * the (.)post intercepting route on in-app navigation.
 */
export function ThreadView({ post }: { post: FeedPost }) {
  const {
    replies,
    likedPosts,
    likedReplies,
    reposted,
    togglePostLike,
    toggleReplyLike,
    toggleRepost,
    addReply,
  } = useSocial();
  const [replyText, setReplyText] = useState("");
  // When set, the composer answers this reply instead of the post — the
  // parent field the data model always carried, finally wired up.
  const [replyTarget, setReplyTarget] = useState<{ id: string; handle: string } | null>(null);

  const liked = likedPosts.has(post.id);
  const repostedThis = reposted.has(post.id);
  const postReplies = replies
    .filter((reply) => reply.postId === post.id)
    .map((reply) => ({
      ...resolveReply(reply),
      parent: reply.parent,
      replyingTo: reply.parent
        ? replies.find((other) => other.id === reply.parent)?.author
        : undefined,
    }));

  const sendReply = () => {
    const text = replyText.trim();
    if (!text) return;
    addReply(post.id, text, replyTarget?.id);
    setReplyText("");
    setReplyTarget(null);
  };

  return (
    <>
      <div className="threadOriginal">
        <div className="threadGrid">
          <div className="threadAvatarCol">
            <PostAvatar post={post} size={40} />
          </div>
          <div className="threadMain">
            <div className="threadAuthor">
              <div>
                <strong>
                  {post.name}
                  {post.verified && (
                    <span className="verified" title="Verified student" style={{ marginLeft: 6 }}>
                      <Check size={9} strokeWidth={3} />
                    </span>
                  )}
                </strong>
                <span>
                  @{post.handle} · {post.time}
                </span>
              </div>
            </div>
            <div className="threadCollege">
              {post.collegeName} · {post.location}
              {post.flair && <span className="flair" style={{ marginLeft: 8 }}>{post.flair}</span>}
            </div>
            <p>{post.text}</p>
          </div>
        </div>
        <div className="actions">
          <button
            className={liked ? "action liked" : "action"}
            onClick={() => togglePostLike(post.id)}
            aria-label="Like"
            aria-pressed={liked}
          >
            <LikeWrap liked={liked}>
              <Heart size={20} fill={liked ? "currentColor" : "none"} />
            </LikeWrap>
            <CountUp className="count" value={post.likes + (liked ? 1 : 0)} />
          </button>
          <span className="action">
            <MessageCircle size={20} /> {postReplies.length}
          </span>
          <button
            className={repostedThis ? "action reposted" : "action"}
            onClick={() => toggleRepost(post.id)}
            aria-label="Repost"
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
        </div>
      </div>

      <div className="replyComposer">
        <PersonAvatar seed={ME} size={40} className="avatar" />
        <div className="composerInputCol">
          {replyTarget && (
            <div className="replyTargetChip">
              <span>
                Replying to <strong>@{replyTarget.handle}</strong>
              </span>
              <button
                onClick={() => setReplyTarget(null)}
                aria-label="Cancel replying to this reply"
              >
                <X size={12} />
              </button>
            </div>
          )}
          <input
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => {
              // Enter sends — unless the IME is mid-composition (Nepali
              // transliteration keyboards confirm with Enter).
              if (e.key === "Enter" && !e.nativeEvent.isComposing) sendReply();
            }}
            // Same ceiling as the composer — a reply is a post, just smaller.
            maxLength={500}
            placeholder={
              replyTarget
                ? `Reply to @${replyTarget.handle} — add what you know…`
                : "Add what you lived through — reply to this..."
            }
            aria-label="Write a reply"
          />
        </div>
        <button onClick={sendReply} aria-label="Send reply">
          <Send size={18} />
        </button>
      </div>

      <div className="sampleReplies">
        {postReplies.length === 0 && (
          <div className="threadEmpty">
            <strong>No replies yet</strong>
            <span>Set the tone — the first reply carries far here.</span>
          </div>
        )}
        {postReplies.map((reply, i) => {
          const replyLiked = likedReplies.has(reply.id);
          const replyLikes = reply.likes + (replyLiked ? 1 : 0);
          return (
            <motion.div
              key={reply.id}
              className={reply.parent ? "replyIsChild" : undefined}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...RISE, delay: Math.min(i * 0.04, 0.24) }}
            >
              <PersonAvatar
                seed={reply.handle}
                src={reply.avatar}
                size={24}
                className="miniAvatar"
              />
              <div>
                <strong>
                  {reply.name}
                  {reply.verified && (
                    <span className="verified" title="Verified student" style={{ marginLeft: 6 }}>
                      <Check size={8} strokeWidth={3} />
                    </span>
                  )}
                </strong>
                <span className="timestamp" style={{ marginLeft: 8, fontSize: 12 }}>
                  @{reply.handle} · {reply.time}
                </span>
                {reply.replyingTo && (
                  <span className="replyContext">Replying to @{reply.replyingTo}</span>
                )}
                <p>{reply.body}</p>
                <div className="replyActions">
                  <button
                    className={replyLiked ? "replyLikeBtn liked" : "replyLikeBtn"}
                    onClick={() => toggleReplyLike(reply.id)}
                    aria-pressed={replyLiked}
                    aria-label={replyLiked ? "Unlike reply" : "Like reply"}
                  >
                    <Heart size={13} fill={replyLiked ? "currentColor" : "none"} />
                    {replyLikes > 0 && (
                      <CountUp className="count" value={replyLikes} />
                    )}
                  </button>
                  <button
                    className="replyReplyBtn"
                    onClick={() =>
                      setReplyTarget({ id: reply.id, handle: reply.handle })
                    }
                  >
                    Reply
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}

/**
 * Shared floating-modal chrome for the thread surfaces — overlay, dialog
 * box, header and close behavior. Body varies by surface.
 */
function ThreadModal({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useModalBehavior(true, close, dialogRef);

  return (
    <AnimatePresence>
      <motion.div
        className="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={close}
      >
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          className="threadModal"
          role="dialog"
          aria-modal="true"
          aria-label="Thread"
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.13, ease: "easeIn" } }}
          transition={SPRING}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modalTop">
            <span>Thread</span>
            <button onClick={close} aria-label="Close">
              <X size={19} />
            </button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Hard-loaded /post/[id] when the server's seed doesn't know the id — the
 * post was composed in this browser (or has been deleted since). The page
 * chrome matches the seed thread page: back link, then the thread, or a
 * gentle empty state instead of a 404. (The back link itself comes from
 * the page — this component is the thread body only.)
 */
export function StoreThreadPage({ id }: { id: string }) {
  const { posts } = useSocial();
  const post = posts.find((p) => p.id === id);
  return (
    <section className="threadPage">
      {post ? (
        <ThreadView post={resolvePost(post)} />
      ) : (
        <div className="threadEmpty" style={{ margin: "28px 20px" }}>
          <strong>This thread isn&apos;t here</strong>
          <span>It may have been deleted, or it lived in another browser.</span>
        </div>
      )}
    </section>
  );
}

/**
 * The intercepted /post/[id] route: the thread floats as a modal over
 * whatever feed surface the user was on. Closing returns to that surface —
 * the URL said /post/[id] the whole time, so the thread stays shareable.
 */
export function InterceptedThread({ post }: { post: FeedPost }) {
  const router = useRouter();
  const close = useCallback(() => router.back(), [router]);
  return (
    <ThreadModal close={close}>
      <ThreadView post={post} />
    </ThreadModal>
  );
}

/**
 * The intercepted route when the server's seed data doesn't know the id —
 * the post may have been composed in this browser (it lives in the local
 * store, not on the server). Falls back to a closable empty state when the
 * store doesn't have it either.
 */
export function StoreThread({ id }: { id: string }) {
  const { posts } = useSocial();
  const router = useRouter();
  const close = useCallback(() => router.back(), [router]);
  const post = posts.find((p) => p.id === id);
  return (
    <ThreadModal close={close}>
      {post ? (
        <ThreadView post={resolvePost(post)} />
      ) : (
        <div className="threadEmpty" style={{ margin: "28px 20px" }}>
          <strong>This thread isn&apos;t here</strong>
          <span>It may have lived in another browser session.</span>
        </div>
      )}
    </ThreadModal>
  );
}
