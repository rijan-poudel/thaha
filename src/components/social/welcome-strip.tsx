"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useSocial } from "./store";

/**
 * The cold-start strip (assessment Tier 1): one dismissible hairline card
 * above the feed that says what this product is and gives the two first
 * actions. Shown until dismissed — the choice persists in localStorage,
 * read through useSyncExternalStore so SSR/hydration stay honest.
 */

const CHANGED_EVENT = "cn:welcomed-changed";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGED_EVENT, callback);
  };
}
function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem("cn:welcomed") !== "1";
  } catch {
    return true; // Private-mode storage failures just mean it shows again.
  }
}
function getServerSnapshot(): boolean {
  return false;
}

export function WelcomeStrip() {
  const { openCompose } = useSocial();
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const dismiss = () => {
    try {
      window.localStorage.setItem("cn:welcomed", "1");
    } catch {
      // Ignore — the strip simply re-shows on a future visit.
    }
    window.dispatchEvent(new Event(CHANGED_EVENT));
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.section
          className="welcomeStrip"
          aria-label="About Campus Nepal"
          initial={false}
          exit={{
            opacity: 0,
            height: 0,
            marginTop: 0,
            marginBottom: 0,
            transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
          }}
          style={{ overflow: "hidden" }}
        >
          <div className="welcomeCopy">
            <strong>Real reviews from Nepali campuses.</strong>
            <span>
              Students who lived the fees, the labs and the attendance rules —
              telling juniors what to do, and why.
            </span>
            <span className="npLine">जे पालेका बताउँछन्, त्यही सत्य हो।</span>
          </div>
          <div className="welcomeActions">
            <Link href="/colleges" className="joinButton">
              Join your campus
            </Link>
            <button className="pillButton" onClick={() => openCompose()}>
              Write the first review
            </button>
          </div>
          <button className="iconButton welcomeDismiss" onClick={dismiss} aria-label="Dismiss">
            <X size={16} />
          </button>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
