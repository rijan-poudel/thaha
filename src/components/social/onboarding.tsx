"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { SPRING } from "./motion";
import { useModalBehavior } from "./modal";
import { useSocial } from "./store";
import { COLLEGES } from "@/lib/social/data";

/**
 * The first-run moment: one question, zero forms — which campus do you
 * call home? The answer joins you to it, so the Following tab, the
 * Activity trail and the college picker start life already personal.
 * Shows once per browser; "Just exploring" skips without judgment, and
 * the welcome strip stands down either way (onboarding supersedes it).
 */

const ONBOARDED_KEY = "cn:onboarded";

function alreadyOnboarded(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDED_KEY) === "1";
  } catch {
    return false;
  }
}

function markOnboarded(): void {
  try {
    window.localStorage.setItem(ONBOARDED_KEY, "1");
    // The cold-start strip has done its job if onboarding has.
    window.localStorage.setItem("cn:welcomed", "1");
  } catch {
    // Private mode: onboarding will simply greet again next visit.
  }
  window.dispatchEvent(new Event("cn:welcomed-changed"));
}

export function Onboarding() {
  const { following, toggleFollow, pushToast } = useSocial();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const finish = (slug: string | null) => {
    if (slug && !following.has(slug)) toggleFollow(slug);
    markOnboarded();
    setOpen(false);
    if (slug) {
      const name = COLLEGES.find((college) => college.slug === slug)?.name;
      if (name) pushToast(`${name} is in your feed`);
    }
  };
  useModalBehavior(open, () => finish(null), dialogRef);

  // Server snapshot problem-free by construction: the modal mounts
  // closed and only a client-side flag check can open it.
  useEffect(() => {
    if (alreadyOnboarded()) return;
    // A breath after load — the shell settles first, the welcome lands second.
    const t = setTimeout(() => setOpen(true), 600);
    return () => clearTimeout(t);
  }, []);

  const college = COLLEGES.find((item) => item.slug === picked);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => finish(null)}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            className="onboard"
            role="dialog"
            aria-modal="true"
            aria-label="Choose your campus"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97, transition: { duration: 0.13, ease: "easeIn" } }}
            transition={SPRING}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="onboardHead">
              <div className="onboardKicker">Campus Nepal</div>
              <h2 className="onboardTitle">Which campus do you call home?</h2>
              <p className="onboardSub">
                Pick yours — the feed, the answers and the Activity trail tune
                themselves around it. You can follow more anytime.
              </p>
              <button
                className="iconButton onboardClose"
                aria-label="Skip onboarding"
                onClick={() => finish(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="onboardGrid" role="listbox" aria-label="Colleges">
              {COLLEGES.map((item) => {
                const selected = picked === item.slug;
                return (
                  <button
                    key={item.slug}
                    role="option"
                    aria-selected={selected}
                    className={selected ? "onboardTile picked" : "onboardTile"}
                    onClick={() => setPicked(item.slug)}
                  >
                    <span className="collegeLogo" style={{ background: item.accent }}>
                      {item.monogram}
                    </span>
                    <span className="onboardTileName">{item.name}</span>
                    <span className="onboardTileCity">{item.city}</span>
                    {selected && (
                      <span className="onboardTick" aria-hidden="true">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="onboardFoot">
              <button className="ghostButton" onClick={() => finish(null)}>
                Just exploring
              </button>
              <button
                className="postButton"
                disabled={!picked}
                onClick={() => finish(picked)}
              >
                {college ? `Join ${college.name}` : "Join your campus"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
