/**
 * Route transition.
 *
 * Previously a `motion.div`, which meant the whole animation runtime shipped in
 * the first load of every page — ~135 KB of JavaScript to fade a wrapper. The
 * `.page-enter` keyframe in globals.css does the identical job for zero bytes,
 * and the `prefers-reduced-motion` block already neutralises it.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
