"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import { useSocial } from "./store";
import { PersonAvatar } from "./avatar";
import { PostItem } from "./post";
import { WelcomeStrip } from "./welcome-strip";
import {
  ME,
  resolvePost,
  studentByUsername,
  type College,
  type Flair,
} from "@/lib/social/data";

const INTENTS: ("All" | Flair)[] = [
  "All",
  "Review",
  "Advice",
  "Warning",
  "Question",
  "Campus Life",
];

/**
 * The "What's new?" strip that tops the Threads feed — one friendly row,
 * avatar to Post pill, that opens the composer.
 */
function ComposerStrip() {
  const { openCompose } = useSocial();
  const me = studentByUsername(ME)!;
  return (
    <button
      className="composerStrip"
      onClick={() => openCompose()}
      aria-label="Create a post"
    >
      <PersonAvatar seed={ME} src={me.avatar} size={40} className="avatar" />
      <span className="composerPlaceholder">
        What should juniors know about your campus?
      </span>
      <span className="stripPostPill">Post</span>
    </button>
  );
}

/**
 * The home feed — composer strip, For you / Following tabs, the intent
 * chips that make the review system legible, and the college filter.
 */
export function HomeFeed({ colleges }: { colleges: College[] }) {
  const { posts, replies, following, activeTag, setActiveTag } = useSocial();
  const [tab, setTab] = useState<"for-you" | "following">("for-you");
  const [college, setCollege] = useState("All colleges");
  const [intent, setIntent] = useState<(typeof INTENTS)[number]>("All");

  const feedPosts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const reply of replies) {
      counts.set(reply.postId, (counts.get(reply.postId) ?? 0) + 1);
    }
    return posts.map((post) => ({
      ...resolvePost(post),
      replies: counts.get(post.id) ?? 0,
    }));
  }, [posts, replies]);

  const filteredPosts = useMemo(() => {
    return feedPosts.filter((post) => {
      const matchCollege =
        college === "All colleges" || post.collegeName === college;
      const matchTab =
        tab === "for-you" || following.has(post.collegeSlug);
      const matchTag = !activeTag || post.tags?.includes(activeTag);
      const matchIntent = intent === "All" || post.flair === intent;
      return matchCollege && matchTab && matchTag && matchIntent;
    });
  }, [feedPosts, following, college, tab, activeTag, intent]);

  return (
    <section className="feedSurface">
      <ComposerStrip />

      <div className="feedTabs" role="tablist" aria-label="Feed">
        {(
          [
            ["for-you", "For you"],
            ["following", "Following"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? "selected" : ""}
            onClick={() => setTab(key)}
          >
            {label}
            {tab === key && (
              <motion.span
                layoutId="feedTabUnderline"
                className="tabUnderline"
                transition={{ type: "spring", stiffness: 520, damping: 42 }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="feedMetaRow">
        <div className="filterChips" role="group" aria-label="Filter by post type">
          {INTENTS.map((item) => (
            <button
              key={item}
              className={intent === item ? "chipToggle on" : "chipToggle"}
              aria-pressed={intent === item}
              onClick={() => setIntent(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="filterWrap">
          <select
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            aria-label="Filter by college"
          >
            <option>All colleges</option>
            {colleges.map((item) => (
              <option key={item.slug}>{item.name}</option>
            ))}
          </select>
          <ChevronDown size={15} />
        </div>
      </div>

      {activeTag && (
        <div className="chipRow padAll">
          <span className="chip">
            #{activeTag}
            <button onClick={() => setActiveTag(null)} aria-label="Clear tag filter">
              <X size={13} />
            </button>
          </span>
        </div>
      )}

      <WelcomeStrip />

      <div className="postsList">
        {filteredPosts.length === 0 ? (
          tab === "following" && following.size === 0 ? (
            <div className="emptyState">
              <strong>Your Following feed is quiet</strong>
              <span>Join a campus — its reviews will lead this tab.</span>
              <Link href="/colleges" className="joinButton">
                Browse campuses
              </Link>
            </div>
          ) : (
            <div className="emptyState">
              {activeTag ? (
                <>
                  <strong>Nothing under #{activeTag} yet</strong>
                  <span>
                    The campus hasn&apos;t weighed in on this one — your post
                    could start it.
                  </span>
                </>
              ) : (
                <>
                  <strong>No conversations found</strong>
                  <span>Try another filter — or write the post that&apos;s missing.</span>
                </>
              )}
            </div>
          )
        ) : (
          filteredPosts.map((post, i) => (
            <PostItem key={post.id} post={post} index={i} />
          ))
        )}
      </div>
    </section>
  );
}
