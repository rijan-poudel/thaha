"use client";

import { useEffect, useRef } from "react";
import { motion, useInView, useMotionValue, useSpring } from "motion/react";
import { cn, signed } from "@/lib/utils";

/** Animated integer that counts up when scrolled into view. */
export function CountUp({
  value,
  className,
  suffix = "",
  prefix = "",
  decimals = 0,
}: {
  value: number;
  className?: string;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 60, damping: 22 });
  const factor = Math.pow(10, decimals);

  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);

  useEffect(() => {
    const unsub = spring.on("change", (v) => {
      if (ref.current) {
        const num = Math.round(v * factor) / factor;
        ref.current.textContent = `${prefix}${num.toFixed(decimals)}${suffix}`;
      }
    });
    return unsub;
  }, [spring, factor, prefix, suffix, decimals]);

  return (
    <span ref={ref} className={cn("tabular", className)}>
      {prefix}0{suffix}
    </span>
  );
}

/** horizontal score bar */
export function ScoreBar({
  value,
  count,
  trend,
  showTrend = true,
  className,
}: {
  value: number;
  count?: number;
  trend?: number;
  showTrend?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20px" });
  return (
    <div ref={ref} className={cn("group", className)}>
      <div className="relative h-[7px] w-full overflow-hidden rounded-sm bg-line/70 dark:bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={inView ? { width: `${value}%` } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={cn("h-full rounded-sm", value >= 70 ? "bg-good" : value >= 45 ? "bg-mixed" : "bg-bad")}
        />
      </div>
      {showTrend && (
        <div className="mt-1.5 flex items-center justify-between text-[0.72rem]">
          <span className="tabular font-medium text-ink/70 dark:text-cream/80">{value}</span>
          {trend !== undefined && (
            <span
              className={cn(
                "tabular font-mono text-[0.65rem]",
                trend > 0 && "text-good",
                trend < 0 && "text-bad",
                trend === 0 && "text-mut",
              )}
            >
              {signed(trend)}
            </span>
          )}
          {count !== undefined && <span className="font-mono text-[0.62rem] text-mut">{count}</span>}
        </div>
      )}
    </div>
  );
}

/** compact trend sparkline (SVG, deterministic from value+trend) */
export function Sparkline({
  points,
  className,
  positive,
}: {
  points: number[];
  className?: string;
  positive?: boolean;
}) {
  const w = 64;
  const h = 20;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const coords = points.map((p, i) => [
    (i / (points.length - 1)) * w,
    h - 3 - ((p - min) / span) * (h - 6),
  ]);
  const path = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const color = positive === undefined ? "var(--color-signal)" : positive ? "var(--color-good)" : "var(--color-bad)";
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className={cn("overflow-visible", className)}
      aria-hidden
    >
      <path d={`${path} L${w},${h} L0,${h} Z`} fill={color} opacity="0.12" />
      <path d={path} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={coords[coords.length - 1][0]} cy={coords[coords.length - 1][1]} r="2" fill={color} />
    </svg>
  );
}

/** tiny delta pill */
export function DeltaBadge({ n, className }: { n: number; className?: string }) {
  const up = n > 0;
  const down = n < 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill border px-1.5 py-0.5 font-mono text-[0.62rem] font-semibold tabular",
        up && "border-good/40 bg-good/10 text-good",
        down && "border-bad/40 bg-bad/10 text-bad",
        !up && !down && "border-line text-mut dark:border-white/15",
        className,
      )}
    >
      {up ? "▲" : down ? "▼" : "•"} {signed(n)}
    </span>
  );
}