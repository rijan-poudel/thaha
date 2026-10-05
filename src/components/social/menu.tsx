"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MoreHorizontal, X } from "lucide-react";
import { SPRING } from "./motion";

/**
 * The ⋯ menu on a panel's header — outside-click and Escape aware. Extra
 * panels offer "Close panel" here, the way the real app does.
 */
export function PanelMenu({
  label,
  onClose,
}: {
  label: string;
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="menuWrap" ref={wrapRef}>
      <button
        className="iconButton moreButton"
        aria-label={`${label} panel options`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(!open)}
      >
        <MoreHorizontal size={20} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="moreMenu"
            role="menu"
            aria-label={`${label} panel options`}
            style={{ transformOrigin: "top right" }}
            initial={{ opacity: 0, scale: 0.92, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.1, ease: "easeIn" } }}
            transition={SPRING}
          >
            {onClose && (
              <button
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onClose();
                }}
              >
                <X size={16} /> Close panel
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
