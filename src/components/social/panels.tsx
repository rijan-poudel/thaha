"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { SPRING } from "./motion";
import { PersonAvatar } from "./avatar";
import { PanelMenu } from "./menu";
import { PostItem } from "./post";
import { resetPersistedSocial } from "./persisted";
import { useSocial } from "./store";
import {
  CollegeSuggestionRow,
  CollegesDirectory,
  EventsFeed,
  RecentSearches,
  SavedReviews,
  SearchResultsList,
  TrendList,
  AllCollegesLink,
  useSiteSearch,
} from "./screens";
import { rememberSearch } from "./search-history";
import { signOutAction } from "@/lib/auth/actions";
import {
  COLLEGES,
  EVENTS,
  ME,
  collegeBySlug,
  resolvePost,
  studentByUsername,
} from "@/lib/social/data";import type { PanelType } from "./prefs";

/**
 * Contents for the panels that pin to the right of the anchor route.
 * The search panel renders its own header (the pill input lives there,
 * like the real app); the rest render body content and let the shell
 * draw the header.
 */

function SearchPanelContent({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const results = useSiteSearch(query);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Keyboard focus without the yank: autoFocus scrolls every ancestor,
  // which on load drags the whole panel row sideways and tucks the feed
  // under the sidebar. preventScroll keeps the row where it is.
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <header className="panelHeader searchHeader">
        <div className="searchPill">
          <Search size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              // Skip IME-confirmation Enters (Nepali transliteration).
              if (event.key === "Enter" && !event.nativeEvent.isComposing) rememberSearch(query);
            }}
            placeholder="Search Campus Nepal"
            aria-label="Search colleges, people, reviews"
            // The shell's "/" shortcut focuses whatever carries this
            // attribute — a pinned search panel counts as much as /explore.
            data-search-input=""
          />
          <AnimatePresence initial={false}>
            {query && (
              <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={SPRING}
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        <PanelMenu label="Search" onClose={onClose} />
      </header>
      <div className="panelBody">
        <section className="feedSurface">
          {results.q ? (
            <SearchResultsList query={query} results={results} />
          ) : (
            <div className="padAll">
              <RecentSearches onPick={setQuery} />
              <div className="exploreSection">
                <div className="exploreTitle">Trending topics</div>
                <TrendList trends={results.trendHits.slice(0, 7)} />
              </div>
              <div className="exploreSection">
                <div className="exploreTitle">Colleges</div>
                {COLLEGES.slice(0, 6).map((college) => (
                  <CollegeSuggestionRow key={college.slug} college={college} />
                ))}
                <AllCollegesLink />
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

/** Activity — the trail this browser actually left, plus what the campus
 * left on it: replies to your posts, replies you wrote, reviews you saved,
 * campuses you follow. Real store data, not a simulated notification feed;
 * a fresh visitor gets the honest empty state. */
export function ActivityScreen() {
  const { posts, replies, savedPosts, following } = useSocial();

  const myPostIds = useMemo(
    () => new Set(posts.filter((post) => post.author === ME).map((post) => post.id)),
    [posts],
  );
  const repliesToMine = useMemo(
    () =>
      replies.filter(
        (reply) => myPostIds.has(reply.postId) && reply.author !== ME,
      ),
    [replies, myPostIds],
  );
  const myReplies = useMemo(
    () => replies.filter((reply) => reply.author === ME),
    [replies],
  );
  const saved = useMemo(
    () => posts.filter((post) => savedPosts.has(post.id)).map(resolvePost),
    [posts, savedPosts],
  );
  const followedColleges = useMemo(
    () => COLLEGES.filter((college) => following.has(college.slug)),
    [following],
  );

  if (
    repliesToMine.length === 0 &&
    myReplies.length === 0 &&
    saved.length === 0 &&
    followedColleges.length === 0
  ) {
    return (
      <section className="feedSurface">
        <div className="padAll">
          <div className="emptyPanel">
            <strong>Nothing yet</strong>
            <span>
              Replies, saves and follows will land here once the campus starts
              talking back.
            </span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="feedSurface">
      {repliesToMine.length > 0 && (
        <div className="exploreSection">
          <div className="exploreTitle padTitle">Replies to your posts</div>
          {repliesToMine.map((reply) => (
            <Link
              key={reply.id}
              href={`/post/${reply.postId}`}
              className="activityRow"
            >
              <span className="activityMain">
                <strong>
                  {studentByUsername(reply.author)?.name ?? `@${reply.author}`}
                </strong>{" "}
                on your post — {reply.content}
              </span>
              <span className="activityTime">{reply.timeAgo}</span>
            </Link>
          ))}
        </div>
      )}

      {myReplies.length > 0 && (
        <div className="exploreSection">
          <div className="exploreTitle padTitle">Your replies</div>
          {myReplies.map((reply) => {
            const parent = posts.find((post) => post.id === reply.postId);
            if (!parent) return null;
            const on = parent.author === ME ? "your post" : resolvePost(parent).name;
            return (
              <Link
                key={reply.id}
                href={`/post/${reply.postId}`}
                className="activityRow"
              >
                <span className="activityMain">
                  <strong>On {on}</strong> — {reply.content}
                </span>
                <span className="activityTime">{reply.timeAgo}</span>
              </Link>
            );
          })}
        </div>
      )}

      {saved.length > 0 && (
        <div className="exploreSection">
          <div className="exploreTitle padTitle">Saved reviews</div>
          {saved.map((post) => (
            <Link key={post.id} href={`/post/${post.id}`} className="activityRow">
              <span className="activityMain">
                <strong>{post.name}</strong> — {post.text}
              </span>
              <span className="activityTime">{post.collegeName}</span>
            </Link>
          ))}
        </div>
      )}

      {followedColleges.length > 0 && (
        <div className="exploreSection">
          <div className="exploreTitle padTitle">Campuses you follow</div>
          {followedColleges.map((college) => (
            <Link
              key={college.slug}
              href={`/college/${college.slug}`}
              className="activityRow"
            >
              <span className="activityMain">
                <strong>{college.name}</strong> — {college.city}
              </span>
              <span className="activityTime">{college.category}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

/** Profile — the same screen the /profile route renders. */
export function ProfileScreen() {
  const { session, posts: allPosts, pushToast } = useSocial();
  const [confirmReset, setConfirmReset] = useState(false);
  const me = studentByUsername(ME)!;
  const college = collegeBySlug(me.college);
  // The store's full post list, resolved for cards — includes posts this
  // browser composed as ME (anonymous ones stay off the profile by design).
  const posts = allPosts
    .filter((post) => post.author === ME)
    .map(resolvePost);

  return (
    <section className="feedSurface">
      <div className="padTop">
        <div className="profileHead">
          <PersonAvatar seed={me.username} src={me.avatar} size={52} className="profileAvatar" />
          <div style={{ minWidth: 0 }}>
            <div className="collegeHeroName">{me.name}</div>
            <div className="collegeHeroMeta">
              <span>@{me.username}</span>
              <span className="dot">·</span>
              <span>{me.program}</span>
              <span className="dot">·</span>
              <span>Joined {me.joined}</span>
            </div>
            <p className="profileBio">{me.bio}</p>
          </div>
        </div>
      </div>

      <div className="padBottom">
        <div className="exploreTitle">Account</div>
        {session ? (
          <div className="settingsRow">
            <span>
              Signed in as {session.displayName} · {session.email}
            </span>
            <form action={signOutAction}>
              <button type="submit" className="joinButton">
                Sign out
              </button>
            </form>
          </div>
        ) : (
          <div className="settingsRow">
            <span>Reviews are public; your email never is.</span>
            <Link href="/sign-in" className="joinButton">
              Sign in
            </Link>
          </div>
        )}
        {confirmReset ? (
          <div className="settingsRow">
            <span>Clear this browser&apos;s posts, replies, likes and saves?</span>
            <span className="resetActions">
              <button
                className="ghostButton"
                onClick={() => {
                  resetPersistedSocial();
                  setConfirmReset(false);
                  pushToast("Demo data cleared — back to the seed feed.");
                }}
              >
                Reset
              </button>
              <button className="ghostButton" onClick={() => setConfirmReset(false)}>
                Keep
              </button>
            </span>
          </div>
        ) : (
          <div className="settingsRow">
            <span>Everything you post here stays in this browser.</span>
            <button className="resetDemo" onClick={() => setConfirmReset(true)}>
              Reset demo data
            </button>
          </div>
        )}
      </div>

      <SavedReviews />

      <div className="exploreTitle padTitle">Your posts</div>
      <div className="postsList">
        {posts.length === 0 ? (
          <div className="emptyState">
            <strong>You haven&apos;t posted yet</strong>
            <span>Your first review will help someone choose better.</span>
          </div>
        ) : (
          posts.map((post) => <PostItem key={post.id} post={post} />)
        )}
      </div>

      <div className="padBottom">
        <span className="sideFooter">
          {college ? `${college.name} · ${college.city}` : "Campus Nepal"}
        </span>
      </div>
    </section>
  );
}

function EventsScreen() {
  return <EventsFeed events={EVENTS} />;
}

function CollegesScreen() {
  return <CollegesDirectory colleges={COLLEGES} />;
}

export function ExtraPanelContent({
  type,
  onClose,
}: {
  type: PanelType;
  onClose: () => void;
}) {
  switch (type) {
    case "search":
      return <SearchPanelContent onClose={onClose} />;
    case "activity":
      return <ActivityScreen />;
    case "profile":
      return <ProfileScreen />;
    case "events":
      return <EventsScreen />;
    case "colleges":
      return <CollegesScreen />;
  }
}
