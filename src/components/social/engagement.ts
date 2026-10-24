"use client";

import { STUDENTS, type Flair } from "@/lib/social/data";
import type { StoredEngagement } from "./persisted";

/**
 * The living-campus engine. The demo's campus is a real place with real
 * people — when you post, the campus answers: one or two students pick up
 * your post and reply, a little later, the way a wall actually works. The
 * replies are scheduled into the persisted blob (pending → landed), so a
 * refresh mid-wait doesn't swallow them and the Activity trail stays
 * honest. When a real backend arrives this module becomes its notification
 * pipeline; the components never learn the difference.
 */

/** Reply voices, keyed by what the post is — a Question draws guidance,
 * a Warning draws corroboration, Campus Life draws banter. Written in the
 * seed data's voice: specific, warm, never "As an AI". */
const REPLY_POOL: Record<Flair, string[]> = {
  Review: [
    "This belongs on the department notice board, honestly.",
    "Read this twice — every word checks out from my side too.",
    "Saving this. My cousin is choosing campuses right now and this is the answer.",
  ],
  Question: [
    "Senior here — the batch group will have this answered within the hour, but the department office directly is still faster. Go before lunch.",
    "Been through this exact thing. Ask the seniors in your section — someone has the form, the link, or the uncle's phone number you need.",
    "Same situation last semester. The answer changed twice before it settled, so keep an eye on the notice board even after someone tells you.",
  ],
  Advice: [
    "Adding one thing: screenshot every form before you hand it in. Has saved me twice this year alone.",
    "Wish I'd read this in first year. Printing it for the wall, not going to lie.",
    "Solid. The only thing I'd add — keep one senior's number saved for the days the office says 'come tomorrow'.",
  ],
  Warning: [
    "Confirming this from the other side. It hasn't changed this year either.",
    "Filing this away for admission season — thank you for the honest receipt.",
    "This is exactly why I tell every junior to walk the labs themselves before paying anything.",
  ],
  "Campus Life": [
    "This is exactly the energy the feed needed today.",
    "Peak campus life. No notes.",
    "Putting this in the batch group right now, no context.",
  ],
};

const FIRST_DELAY_MS = 22_000;
const FIRST_SPREAD_MS = 16_000;
const SECOND_DELAY_MS = 55_000;
const SECOND_SPREAD_MS = 35_000;
const SECOND_CHANCE = 0.65;

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

/** Voices for this post: same-campus students first (the wall they'd
 * actually read), then anyone — never officials, never you, no repeats. */
function pickAuthors(college: string, count: number): string[] {
  const eligible = STUDENTS.filter(
    (student) => !student.official && student.username !== "aarav",
  );
  const sameCampus = eligible.filter((s) => s.college === college);
  const authors: string[] = [];
  const pool = [...sameCampus, ...eligible.filter((s) => !sameCampus.includes(s))];
  while (authors.length < count && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length);
    authors.push(pool.splice(index, 1)[0].username);
  }
  return authors;
}

/** Schedule the campus's response to a just-posted draft. One reply is
 * certain; a second often follows. Timings land in the blob, so they
 * survive refreshes and materialize on the next visit if need be. */
export function makeEngagements(
  postId: string,
  college: string,
  flair: Flair | undefined,
): StoredEngagement[] {
  const authors = pickAuthors(college, 1 + (Math.random() < SECOND_CHANCE ? 1 : 0));
  const now = Date.now();
  return authors.map((author, index) => ({
    at:
      index === 0
        ? now + FIRST_DELAY_MS + Math.random() * FIRST_SPREAD_MS
        : now + SECOND_DELAY_MS + Math.random() * SECOND_SPREAD_MS,
    postId,
    author,
    content: pick(REPLY_POOL[flair ?? "Campus Life"]),
  }));
}
