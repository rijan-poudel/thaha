"use client";

import {
  useCallback,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "framer-motion";
import { Check } from "lucide-react";
import { useSocial } from "./store";

/**
 * Shared motion primitives for the micro-interaction layer. The rule of
 * the house: movement is physical (ink on paper — things press, pop and
 * settle), always springy, and every primitive here honors the reduced-
 * motion preference either through MotionConfig or an explicit check.
 */

/** Spring preset for JS-driven motion — matches --ease-spring's feel. */
export const SPRING = { type: "spring", stiffness: 420, damping: 32 } as const;

/** A soft entrance for things that fade-and-rise into the page. */
export const RISE = { duration: 0.24, ease: [0.22, 1, 0.36, 1] } as const;

/** Exits move away faster than entrances arrive — things should leave
 * before they start to drag (same curve family as --ease-out, reversed). */
export const EXIT = { duration: 0.15, ease: [0.4, 0, 1, 1] } as const;

/**
 * A count that is ALWAYS exact: plain React text, committed without a
 * single animation frame. An earlier version rolled numbers through
 * framer's useSpring — but springs run on the rAF frameloop, so in a
 * frame-throttled tab (background window, battery saver, low-end device)
 * the number sat frozen at its old value while the heart showed the
 * opposite. Counts are content, not decoration: the LikeWrap/Repost pop
 * carries the moment, the number must tell the truth instantly.
 */
export function CountUp({
  value,
  format,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const fmt = format ?? ((n: number) => Math.round(n).toLocaleString("en-US"));
  return <span className={className}>{fmt(value)}</span>;
}

function subscribePointerFine(onChange: () => void) {
  const mq = window.matchMedia("(pointer: fine)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Cursor magnetism for the few large controls that can afford it (the
 * compose FAB). The element leans up to `max` px toward the pointer and
 * springs home on leave. Coarse pointers and reduced motion opt out.
 */
export function useMagnetic(strength = 0.25, max = 4) {
  const reduce = useReducedMotion();
  const finePointer = useSyncExternalStore(
    subscribePointerFine,
    () => window.matchMedia("(pointer: fine)").matches,
    () => false,
  );
  const x = useSpring(0, { stiffness: 320, damping: 22 });
  const y = useSpring(0, { stiffness: 320, damping: 22 });

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!finePointer || reduce) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      x.set(Math.max(-max, Math.min(max, dx * strength)));
      y.set(Math.max(-max, Math.min(max, dy * strength)));
    },
    [finePointer, reduce, strength, max, x, y],
  );
  const onPointerLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  const style: { x: MotionValue<number>; y: MotionValue<number> } = { x, y };
  return { style, onPointerMove, onPointerLeave };
}

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

/**
 * The stage an engagement icon sits on. When `liked` flips true the icon
 * pops (scale + tilt keyframes), a ring expands, and six ink sparks fly
 * out — the whole burst lives in currentColor so it follows the monochrome
 * theme. Reduced motion: MotionConfig flattens the transforms, the opacity
 * fades still run.
 */
export function LikeWrap({
  liked,
  children,
}: {
  liked: boolean;
  children: ReactNode;
}) {
  const [bursting, setBursting] = useState(false);
  // Adjust-during-render: starting a burst the first render we see a
  // false→true flip, and re-arming so a later re-like bursts again.
  const [prevLiked, setPrevLiked] = useState(liked);
  if (liked !== prevLiked) {
    setPrevLiked(liked);
    setBursting(liked);
  }

  return (
    <motion.span
      className="likeWrap"
      animate={liked ? { scale: [1, 1.32, 0.92, 1], rotate: [0, -10, 6, 0] } : { scale: 1, rotate: 0 }}
      transition={{ duration: 0.4, times: [0, 0.4, 0.72, 1] }}
    >
      {children}
      {bursting && (
        <>
          <motion.span
            className="likeRing"
            aria-hidden="true"
            initial={{ scale: 0.5, opacity: 0.9 }}
            animate={{ scale: 1.35, opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            onAnimationComplete={() => setBursting(false)}
          />
          {SPARK_ANGLES.map((deg, i) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <motion.span
                key={deg}
                className="likeSpark"
                aria-hidden="true"
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{
                  x: Math.cos(rad) * 13,
                  y: Math.sin(rad) * 13,
                  scale: 0.3,
                  opacity: 0,
                }}
                transition={{ duration: 0.45, ease: "easeOut", delay: i * 0.008 }}
              />
            );
          })}
        </>
      )}
    </motion.span>
  );
}

/**
 * The toast stack — feedback that doesn't rely on context staying mounted
 * ("Link copied", "Saved"). Ink pill, springs up from the bottom edge,
 * lives above the mobile dock. The stack itself is the live region.
 */
export function ToastStack() {
  const { toasts } = useSocial();
  return (
    <div className="toastStack" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96, transition: EXIT }}
            transition={SPRING}
          >
            <Check size={14} strokeWidth={3} />
            {toast.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
