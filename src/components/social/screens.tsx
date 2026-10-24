"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CalendarPlus, Search, X } from "lucide-react";
import { CountUp, SPRING } from "./motion";
import { PersonAvatar } from "./avatar";
import { useSocial } from "./store";
import {
  clearSearches,
  rememberSearch,
  removeSearch,
  useRecentSearches,
} from "./search-history";
import { Clock } from "lucide-react";
import { PostItem } from "./post";
import {
  COLLEGES,
  STUDENTS,
  TRENDS,
  collegeBySlug,
  formatCount,
  formatExact,
  resolvePost,
  type CampusEvent,
  type College,
  type FeedPost,
  type Student,
  type Trend,
} from "@/lib/social/data";
import type { BriefingItem } from "@/lib/social/data";

/** Join / Joined — the one affiliation action, everywhere. The label
 * cascades vertically on toggle and a check springs in with "Joined". */
export function JoinToggle({ slug }: { slug: string }) {
  const { following, toggleFollow } = useSocial();
  const isJoined = following.has(slug);
  return (
    <button
      className={isJoined ? "joinButton joined" : "joinButton"}
      onClick={() => toggleFollow(slug)}
      aria-pressed={isJoined}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isJoined ? "joined" : "join"}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.13, ease: "easeOut" }}
          style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
        >
          {isJoined ? (
            <>
              Joined <Check size={13} strokeWidth={3} />
            </>
          ) : (
            "Join"
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/** One college row — logo, name, meta, join. Used by every directory surface. */
export function CollegeSuggestionRow({ college }: { college: College }) {
  return (
    <div className="collegeSuggestion">
      <Link
        href={`/college/${college.slug}`}
        className="collegeLogo"
        style={{ background: college.accent }}
      >
        {college.monogram}
      </Link>
      <Link href={`/college/${college.slug}`} className="collegeCopy">
        <strong>
          {college.name}
          {college.verified && (
            <span
              className="verified"
              title="Verified"
              style={{ marginLeft: 6, display: "inline-grid" }}
            >
              <Check size={9} strokeWidth={3} />
            </span>
          )}
        </strong>
        <span>
          {college.city} · {college.university}
        </span>
        <span>
          {formatCount(college.members)} students · {formatCount(college.active)} active
        </span>
      </Link>
      <JoinToggle slug={college.slug} />
    </div>
  );
}

/** The browse sections cap the directory at a handful of rows; this row
 * hands the rest of the catalog over to /colleges. */
export function AllCollegesLink() {
  return (
    <Link href="/colleges" className="allCollegesLink">
      Browse all {COLLEGES.length} colleges
    </Link>
  );
}

/** Trending hashtags — tapping one slices the home feed to that tag. */
export function TrendList({ trends }: { trends: Trend[] }) {
  const { setActiveTag } = useSocial();
  const router = useRouter();
  return (
    <>
      {trends.map((trend, index) => (
        <button
          key={trend.tag}
          className="trendItem"
          onClick={() => {
            setActiveTag(trend.tag);
            router.push("/");
          }}
        >
          <div className="trendNumber">{String(index + 1).padStart(2, "0")}</div>
          <div>
            <div className="trendTag">{trend.tag}</div>
            <div className="trendMeta">
              {formatCount(trend.posts)} posts · {trend.context}
            </div>
          </div>
        </button>
      ))}
    </>
  );
}

interface SiteSearchResults {
  q: string;
  trendHits: Trend[];
  collegeHits: College[];
  peopleHits: Student[];
  postHits: FeedPost[];
}

/** The one search used by the search panel and the explore page. Searches
 * the store's full post list, so posts composed in this browser are
 * findable too. */
export function useSiteSearch(query: string): SiteSearchResults {
  const { posts } = useSocial();
  const q = query.trim().toLowerCase();
  return useMemo(() => {
    const match = (text: string) => !q || text.toLowerCase().includes(q);
    const postPool = posts.map(resolvePost);
    return {
      q,
      trendHits: TRENDS.filter((trend) => match(`${trend.tag} ${trend.context}`)),
      collegeHits: COLLEGES.filter((college) =>
        match(
          `${college.name} ${college.city} ${college.category} ${college.university}`,
        ),
      ),
      peopleHits: STUDENTS.filter(
        (student) =>
          !student.official &&
          match(`${student.name} ${student.username} ${student.program} ${student.bio}`),
      ),
      postHits: postPool.filter((post) =>
        match(
          `${post.text} ${post.name} ${post.collegeName} ${post.tags?.join(" ") ?? ""}`,
        ),
      ),
    };
  }, [q, posts]);
}

/**
 * Full results for a query — the live counts line, then trends, colleges,
 * people and matching reviews. Shared by the search panel and explore page.
 */
export function SearchResultsList({
  query,
  results,
}: {
  query: string;
  results: SiteSearchResults;
}) {
  const { q, trendHits, collegeHits, peopleHits, postHits } = results;

  if (
    q &&
    collegeHits.length === 0 &&
    peopleHits.length === 0 &&
    postHits.length === 0 &&
    trendHits.length === 0
  ) {
    return (
      <div className="emptyState">
        <Search size={24} />
        <strong>Nothing matches “{query.trim()}”</strong>
        <span>Try a college name, a topic like fees or labs, or a friend&apos;s handle.</span>
      </div>
    );
  }

  return (
    <>
      <div className="padAll">
      {q && (
        <p className="pageSub counts" aria-live="polite">
          <CountUp value={postHits.length} /> {postHits.length === 1 ? "review" : "reviews"} ·{" "}
          <CountUp value={collegeHits.length} /> {collegeHits.length === 1 ? "college" : "colleges"} ·{" "}
          <CountUp value={peopleHits.length} /> {peopleHits.length === 1 ? "person" : "people"}
        </p>
      )}

      {trendHits.length > 0 && (
        <div className="exploreSection">
          <div className="exploreTitle">Trending topics</div>
          <TrendList trends={trendHits} />
        </div>
      )}

        {collegeHits.length > 0 && (
          <div className="exploreSection">
            <div className="exploreTitle">Colleges</div>
            {collegeHits.map((college) => (
              <CollegeSuggestionRow key={college.slug} college={college} />
            ))}
          </div>
        )}

        {peopleHits.length > 0 && (
          <div className="exploreSection">
            <div className="exploreTitle">People</div>
            {peopleHits.map((student) => (
              <div className="collegeSuggestion" key={student.username}>
                <PersonAvatar
                  seed={student.username}
                  src={student.avatar}
                  size={40}
                  className="avatar"
                />
                <Link href={`/u/${student.username}`} className="collegeCopy">
                  <strong>{student.name}</strong>
                  <span>
                    @{student.username} · {student.program}
                  </span>
                  <span>{collegeBySlug(student.college)?.name}</span>
                </Link>
                <Link href={`/u/${student.username}`} className="joinButton">
                  View
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {q && postHits.length > 0 && (
        <div className="postsList">
          {postHits.map((post) => (
            <PostItem key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  );
}

/** Recent searches — committed queries (Enter), newest first. Picking one
 * refills the field; the × forgets a single entry. */
export function RecentSearches({ onPick }: { onPick: (query: string) => void }) {
  const recent = useRecentSearches();
  if (recent.length === 0) return null;
  return (
    <div className="exploreSection">
      <div className="exploreTitleRow">
        <div className="exploreTitle">Recent</div>
        <button className="recentClear" onClick={clearSearches}>
          Clear
        </button>
      </div>
      {recent.map((query) => (
        <div key={query} className="recentRow">
          <button className="recentText" onClick={() => onPick(query)}>
            <Clock size={14} aria-hidden="true" />
            <span>{query}</span>
          </button>
          <button
            className="recentRemove"
            aria-label={`Remove ${query} from recent searches`}
            onClick={() => removeSearch(query)}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

/** The explore page — the search pill on top, browse sections beneath. */
export function ExploreScreen() {
  const [query, setQuery] = useState("");
  const results = useSiteSearch(query);

  return (
    <section className="feedSurface">
      <div className="padAll">
        <div className="searchPill">
          <Search size={16} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              // Skip IME-confirmation Enters (Nepali transliteration).
              if (event.key === "Enter" && !event.nativeEvent.isComposing) rememberSearch(query);
            }}
            placeholder="Search Campus Nepal"
            aria-label="Search colleges, people, reviews"
            data-search-input=""
            autoFocus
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
      </div>

      {results.q ? (
        <SearchResultsList query={query} results={results} />
      ) : (
        <div className="padAll">
          <RecentSearches onPick={setQuery} />
          <div className="exploreSection">
            <div className="exploreTitle">Trending topics</div>
            <TrendList trends={results.trendHits} />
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
  );
}

/** All colleges — the /colleges directory. */
export function CollegesDirectory({ colleges }: { colleges: College[] }) {
  return (
    <section className="feedSurface">
      <div className="padAll" style={{ paddingTop: 6 }}>
        {colleges.map((college) => (
          <CollegeSuggestionRow key={college.slug} college={college} />
        ))}
      </div>
    </section>
  );
}

/** College hero — monogram, name, meta, about, one quiet fact line. */
export function CollegeHero({
  college,
  postCount,
}: {
  college: College;
  /** Seed-post baseline from the server; posts composed here add to it. */
  postCount: number;
}) {
  const { userPosts } = useSocial();
  const count = postCount + userPosts.filter((post) => post.college === college.slug).length;
  return (
    <div className="collegeHero">
      <div className="collegeLogoLarge" style={{ background: college.accent }}>
        {college.monogram}
      </div>
      <div className="collegeHeroMain">
        <div className="collegeHeroId">
          <div className="collegeHeroNameRow">
            <div className="collegeHeroName">{college.name}</div>
            <JoinToggle slug={college.slug} />
          </div>
          <div className="collegeHeroMeta">
            <span>{college.city}</span>
            <span className="dot">·</span>
            <span>{college.category}</span>
            <span className="dot">·</span>
            <span>{college.university}</span>
          </div>
        </div>
        <p className="collegeHeroAbout">{college.about}</p>
        <p className="collegeHeroFacts">
          <CountUp value={college.members} format={formatCount} /> students ·{" "}
          <CountUp value={college.active} format={formatCount} /> active now ·{" "}
          {count} {count === 1 ? "review" : "reviews"} &amp; posts
        </p>
      </div>
    </div>
  );
}

/**
 * A college's post list, store-aware: posts composed in this browser for
 * this campus sit above the seed posts, so "Add your take" visibly lands.
 * Only userPosts are pulled from the store — the seed arrives once, via
 * the seedPosts prop.
 */
export function CollegePosts({
  slug,
  seedPosts,
}: {
  slug: string;
  seedPosts: FeedPost[];
}) {
  const { userPosts } = useSocial();
  const collegePosts = [
    ...userPosts.filter((post) => post.college === slug).map(resolvePost),
    ...seedPosts,
  ];
  if (collegePosts.length === 0) {
    return (
      <div className="emptyState">
        <strong>Nothing from this campus yet</strong>
        <span>Be the first to review it — the juniors are waiting.</span>
      </div>
    );
  }
  return (
    <div className="postsList flush">
      {collegePosts.map((post) => (
        <PostItem key={post.id} post={post} />
      ))}
    </div>
  );
}

/**
 * A student's post list, store-aware: posts composed as this persona in
 * this browser sit above their seed posts. Anonymous posts carry no
 * username, so they never appear here — by design.
 */
export function StudentPosts({
  username,
  seedPosts,
}: {
  username: string;
  seedPosts: FeedPost[];
}) {
  const { userPosts } = useSocial();
  const posts = [
    ...userPosts.filter((post) => post.author === username).map(resolvePost),
    ...seedPosts,
  ];
  if (posts.length === 0) {
    return (
      <div className="emptyState">
        <strong>No posts yet</strong>
        <span>When they share a review or advice, it lands here.</span>
      </div>
    );
  }
  return (
    <div className="postsList">
      {posts.map((post) => (
        <PostItem key={post.id} post={post} />
      ))}
    </div>
  );
}

/**
 * The campus briefing — the algorithmic answer layer. Each row is the
 * question a junior brings, the strongest verdict the campus's own posts
 * offer, and the door into that conversation. Rendered only when the
 * college has enough signal for a real answer.
 */
export function CollegeBriefing({
  items,
  total,
  collegeSlug,
}: {
  items: BriefingItem[];
  total: number;
  collegeSlug: string;
}) {
  const { openCompose } = useSocial();
  const router = useRouter();

  if (items.length === 0) return null;

  return (
    <div className="briefing">
      <h2 className="briefingTitle">Straight answers.</h2>
      <p className="briefingSub">
        Pulled from {total} posts on this campus — ranked by what juniors keep
        asking and which replies carried the most weight.
      </p>
      <div className="briefingRows">
        {items.map((item) => (
          <article className="briefingRow" key={item.id}>
            <h3 className="briefingQuestion">{item.question}</h3>
            <p className="briefingQuote">{item.verdict}</p>
              <div className="briefingMeta">
                <button
                  className="briefingThread"
                  onClick={() => router.push(`/post/${item.postId}`)}
                  aria-label={`Read the full thread by ${item.authorName}`}
                >
                  — {item.authorName}
                </button>
                <span className="briefingFacts">
                  {item.engagement} · drawn from {item.total}{" "}
                  {item.total === 1 ? "post" : "posts"}
                </span>
              </div>
          </article>
        ))}
      </div>
      <div className="briefingFoot">
        <button className="joinButton" onClick={() => openCompose(collegeSlug)}>
          Add your take
        </button>
        <span className="briefingHint">Your post joins the same conversation.</span>
      </div>
    </div>
  );
}

/** The campus's own upcoming events, on its page — the /events surface
 * previewed where the campus lives. Past events don't render (the events
 * page keeps the archive); nothing upcoming renders nothing at all. */
export function CollegeEvents({ events }: { events: CampusEvent[] }) {
  const upcoming = events.filter((event) => !eventIsPast(event)).slice(0, 3);
  if (upcoming.length === 0) return null;
  return (
    <div className="collegeEvents">
      <h2 className="briefingTitle">Upcoming here.</h2>
      <div className="collegeEventRows">
        {upcoming.map((event) => (
          <div className="collegeEventRow" key={event.id}>
            <div className="eventDate">
              <span>{event.month.toUpperCase()}</span>
              <strong>{event.day}</strong>
            </div>
            <div className="collegeEventMain">
              <div className="eventRowTitle">{event.title}</div>
              <div className="eventRowMeta">
                <span>
                  {event.weekday} {event.time}
                </span>
                <span className="dot">·</span>
                <span>{event.location}</span>
              </div>
            </div>
            <a
              className="calLink"
              href={calendarUrl(event)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <CalendarPlus size={13} /> Calendar
            </a>
          </div>
        ))}
      </div>
      <Link href="/events" className="allCollegesLink collegeEventsLink">
        All campus events
      </Link>
    </div>
  );
}

/** Events — month groups, a college filter, and anchorable rows. Past
 * events stay visible but retire quietly; upcoming ones get a real
 * "add to calendar" escape hatch. */
const MONTH_INDEX: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

function eventIsPast(event: CampusEvent): boolean {
  const end = new Date(
    event.year,
    MONTH_INDEX[event.month] ?? 0,
    Number(event.day),
    23,
    59,
    59,
  );
  return end.getTime() < Date.now();
}

function parseTime(time: string): { hours: number; minutes: number } {
  const match = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return { hours: 10, minutes: 0 };
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (match[3].toUpperCase() === "PM" && hours !== 12) hours += 12;
  if (match[3].toUpperCase() === "AM" && hours === 12) hours = 0;
  return { hours, minutes };
}

/** A Google Calendar template link — the one calendar integration that
 * needs no backend and no auth for the person adding the event. */
function calendarUrl(event: CampusEvent): string {
  const { hours, minutes } = parseTime(event.time);
  const start = new Date(event.year, MONTH_INDEX[event.month] ?? 0, Number(event.day), hours, minutes);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const stamp = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
      d.getDate(),
    ).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(
      d.getMinutes(),
    ).padStart(2, "0")}00`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${event.title} — ${collegeBySlug(event.college)?.name ?? "Campus Nepal"}`,
    dates: `${stamp(start)}/${stamp(end)}`,
    location: event.location,
    details: event.description ?? "",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function EventsFeed({ events }: { events: CampusEvent[] }) {
  const { interested, toggleInterested } = useSocial();
  const [collegeFilter, setCollegeFilter] = useState("All");

  const collegeOptions = useMemo(
    () => [...new Set(events.map((event) => event.college))],
    [events],
  );
  const visible = events.filter(
    (event) => collegeFilter === "All" || event.college === collegeFilter,
  );
  const groups = useMemo(() => {
    const monthNames: Record<string, string> = {
      Oct: "October",
      Nov: "November",
      Dec: "December",
    };
    const map = new Map<string, CampusEvent[]>();
    for (const event of visible) {
      const key = monthNames[event.month] ?? event.month;
      map.set(key, [...(map.get(key) ?? []), event]);
    }
    return [...map.entries()];
  }, [visible]);

  return (
    <section className="feedSurface">
      <div className="padAll" style={{ paddingTop: 6 }}>
        <div className="filterChips" role="group" aria-label="Filter events by college">
          <button
            className={collegeFilter === "All" ? "chipToggle on" : "chipToggle"}
            aria-pressed={collegeFilter === "All"}
            onClick={() => setCollegeFilter("All")}
          >
            All colleges
          </button>
          {collegeOptions.map((slug) => (
            <button
              key={slug}
              className={collegeFilter === slug ? "chipToggle on" : "chipToggle"}
              aria-pressed={collegeFilter === slug}
              onClick={() => setCollegeFilter(slug)}
            >
              {collegeBySlug(slug)?.name ?? slug}
            </button>
          ))}
        </div>

        {groups.map(([month, monthEvents]) => (
          <div key={month}>
            <div className="monthHead">{month}</div>
            {monthEvents.map((event) => {
              const going = interested.has(event.id);
              const past = eventIsPast(event);
              // When a college filter is active the chip already says which
              // campus you're looking at — repeating it in every row is
              // noise that wraps the meta line.
              const showCollege = collegeFilter === "All";
              return (
                <div
                  className={past ? "eventRow past" : "eventRow"}
                  key={event.id}
                  id={event.id}
                >
                  <div className="eventDate">
                    <span>{event.month.toUpperCase()}</span>
                    <strong>{event.day}</strong>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="eventRowTitle">{event.title}</div>
                    <div className="eventRowMeta">
                      {showCollege && (
                        <>
                          <span>{collegeBySlug(event.college)?.name ?? event.college}</span>
                          <span className="dot">·</span>
                        </>
                      )}
                      <span>
                        {event.weekday} {event.time}
                      </span>
                      <span className="dot">·</span>
                      <span>{event.location}</span>
                    </div>
                    {event.description && (
                      <div className="eventRowDesc">{event.description}</div>
                    )}
                    {!past && (
                      <a
                        className="calLink"
                        href={calendarUrl(event)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <CalendarPlus size={13} /> Add to calendar
                      </a>
                    )}
                  </div>
                  {past ? (
                    <span className="eventDone">
                      Happened · {event.month} {event.day}
                    </span>
                  ) : (
                    <button
                      className={going ? "goingButton on" : "goingButton"}
                      onClick={() => toggleInterested(event.id)}
                      aria-pressed={going}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={going ? "on" : "off"}
                          initial={{ y: 8, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -8, opacity: 0 }}
                          transition={{ duration: 0.12, ease: "easeOut" }}
                          style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                        >
                          {going ? (
                            <>
                              Going <Check size={13} strokeWidth={3} /> ·{" "}
                              {formatExact(event.going + 1)}
                            </>
                          ) : (
                            <>Going · {formatExact(event.going)}</>
                          )}
                        </motion.span>
                      </AnimatePresence>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
        {visible.length === 0 && (
          <div className="emptyPanel" style={{ marginTop: 12 }}>
            <strong>No events for this college yet</strong>
            <span>When something is scheduled, it lands here first.</span>
          </div>
        )}
      </div>
    </section>
  );
}

/** Saved reviews — reviews are reference material; this is the shortlist.
 * Resolves from the store so posts composed here can be saved too. */
export function SavedReviews() {
  const { savedPosts, posts } = useSocial();
  const saved = posts
    .filter((post) => savedPosts.has(post.id))
    .map(resolvePost);
  if (saved.length === 0) return null;
  return (
    <>
      <div className="exploreTitle padTitle">Saved reviews</div>
      <div className="postsList">
        {saved.map((post) => (
          <PostItem key={post.id} post={post} />
        ))}
      </div>
    </>
  );
}
