"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import { SPRING } from "./motion";
import { PersonAvatar } from "./avatar";
import { useSocial } from "./store";
import { useModalBehavior } from "./modal";
import { COLLEGES, ME, studentByUsername, type Flair } from "@/lib/social/data";

const FLAIRS: Flair[] = ["Review", "Advice", "Warning", "Question", "Campus Life"];
const MAX_LENGTH = 500;

/**
 * The in-progress post survives closing the modal, navigating, even a
 * refresh — a 400-character review should never die to an accidental
 * Escape. Cleared the moment the text is emptied (posting empties it).
 */
const DRAFT_KEY = "thaha:compose-draft";

interface StoredDraft {
  content: string;
  flair?: Flair;
  anonymous: boolean;
}

function readDraft(): StoredDraft {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object") {
      const d = parsed as Partial<StoredDraft>;
      if (typeof d.content === "string") {
        return {
          content: d.content,
          flair: d.flair,
          anonymous: d.anonymous === true,
        };
      }
    }
  } catch {
    // No draft, or storage is unavailable — start clean.
  }
  return { content: "", flair: undefined, anonymous: false };
}

function writeDraft(draft: StoredDraft): void {
  try {
    if (draft.content.trim()) {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } else {
      window.localStorage.removeItem(DRAFT_KEY);
    }
  } catch {
    // Private mode: the draft just lives for this session.
  }
}

function SelectChevron() {
  return (
    <ChevronDown
      size={13}
      style={{
        position: "absolute",
        right: 8,
        pointerEvents: "none",
        color: "var(--text-2)",
      }}
    />
  );
}

/**
 * The compose modal — write a review, a piece of advice, a warning or a
 * question for the juniors. Anonymous posting swaps the author for the
 * campus ghost. Posting lands you on the feed so the new post is visible.
 */
export function ComposeModal() {
  const { composeOpen, composeCollege, closeCompose, submitPost } = useSocial();
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const me = studentByUsername(ME)!;
  // Restored from the persisted draft — opening the composer mid-thought
  // finds the words still there.
  const [draft, setDraft] = useState<string>(() => readDraft().content);
  const [college, setCollege] = useState(me.college);
  const [flair, setFlair] = useState<Flair | undefined>(() => readDraft().flair);
  const [anonymous, setAnonymous] = useState<boolean>(() => readDraft().anonymous);

  // Every change is written straight through; an empty draft removes the
  // key, so posting (which empties the text) cleans up after itself.
  useEffect(() => {
    writeDraft({ content: draft, flair, anonymous });
  }, [draft, flair, anonymous]);

  useModalBehavior(composeOpen, closeCompose, dialogRef);

  // A compose request can arrive with a pre-selected college (college page).
  // Adjusted during render, React-style, instead of in an effect.
  const [lastExternalCollege, setLastExternalCollege] = useState<string | null>(null);
  if (composeCollege !== lastExternalCollege) {
    setLastExternalCollege(composeCollege);
    if (composeCollege) setCollege(composeCollege);
  }

  const collegeName = COLLEGES.find((c) => c.slug === college)?.name ?? college;
  const canPost = draft.trim().length > 0;

  const post = useCallback(() => {
    if (!canPost) return;
    submitPost({ content: draft.trim(), college, flair, anonymous });
    setDraft("");
    setAnonymous(false);
    // Feedback that doesn't rely on the modal: the feed shows the post.
    router.push("/");
  }, [canPost, draft, college, flair, anonymous, submitPost, router]);

  return (
    <AnimatePresence>
      {composeOpen && (
        <motion.div
          className="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={closeCompose}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            className="composer"
            role="dialog"
            aria-modal="true"
            aria-label="Create a post"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97, transition: { duration: 0.13, ease: "easeIn" } }}
            transition={SPRING}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="composerHeader">
              <strong>Create a post</strong>
              <button onClick={closeCompose} aria-label="Close">
                <X size={19} />
              </button>
            </div>
            <div className="composerBody">
              <PersonAvatar seed={ME} src={me.avatar} size={40} className="avatar" />
              <div className="composerFields">
                <div className="composerIdentity">
                  {anonymous ? "Anonymous" : me.name} · <span>{collegeName}</span>
                </div>
                <textarea
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, MAX_LENGTH))}
                  onKeyDown={(e) => {
                    // isComposing: an IME confirms with Enter — Nepali
                    // transliteration keyboards must not submit mid-word.
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !e.nativeEvent.isComposing) post();
                  }}
                  placeholder="आफ्नो क्याम्पसको बारेमा जुनियरहरूले के जान्नुपर्छ?"
                  rows={6}
                  aria-label="Write your post"
                />
                {anonymous && (
                  <p className="anonNote">
                    Your name won&apos;t appear anywhere — and anonymous posts
                    can&apos;t be edited after posting.
                  </p>
                )}
                {/* Writing first, config last — the selects and the anon
                    toggle live in the footer, next to the action they
                    configure, instead of pushing the textarea down. */}
                <div className="composerFooter">
                  <div className="composerMetaRow">
                    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                      <select
                        className="miniSelect"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        aria-label="Post to college"
                      >
                        {COLLEGES.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <SelectChevron />
                    </div>
                    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                      <select
                        className="miniSelect"
                        value={flair ?? "Review"}
                        onChange={(e) => setFlair(e.target.value as Flair)}
                        aria-label="Post type"
                      >
                        {FLAIRS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                      <SelectChevron />
                    </div>
                    <button
                      className={anonymous ? "anonToggle on" : "anonToggle"}
                      onClick={() => setAnonymous(!anonymous)}
                      aria-pressed={anonymous}
                    >
                      Post anonymously
                    </button>
                  </div>
                  <span
                    className={draft.length >= MAX_LENGTH - 50 ? "charCounter limit" : "charCounter"}
                    aria-live="polite"
                  >
                    {draft.length}/{MAX_LENGTH}
                  </span>
                  {/* ⌘/Ctrl+Enter posts (see the textarea's onKeyDown).
                      The footer has no room for a visible hint, so the
                      button carries it on hover. */}
                  <button
                    className="postButton"
                    disabled={!canPost}
                    onClick={post}
                    title="⌘/Ctrl+Enter also posts"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
