/**
 * The bloom generator — a unique, deterministic avatar for every person
 * who has no photo. Same seed in, same avatar out, forever: the SVG is
 * derived from a hashed seed through a small PRNG, so it renders
 * identically on server and client with no storage and no network.
 *
 * The house style: pastel disc, two soft organic blobs, one ring or dot
 * accent. Everything is a circle or a bezier — curvy and friendly, never
 * angular. Pastel avatars are content identity, like college monograms.
 */

export interface BloomPalette {
  bg: string;
  mid: string;
  accent: string;
}

const PALETTES: BloomPalette[] = [
  { bg: "#FFE8D9", mid: "#FFC7A8", accent: "#F79E78" }, // peach
  { bg: "#FFE3EC", mid: "#FFB8D1", accent: "#F48FB1" }, // rose
  { bg: "#DDF3E7", mid: "#A9E5C3", accent: "#6FCFA4" }, // mint
  { bg: "#DEEBFF", mid: "#B0D4F7", accent: "#82B8EE" }, // sky
  { bg: "#EBE4FF", mid: "#CBB8F9", accent: "#A88FE8" }, // lilac
  { bg: "#FFF4D1", mid: "#FFE291", accent: "#F7C948" }, // butter
  { bg: "#DCF1F1", mid: "#ABE0E0", accent: "#7ACFCF" }, // aqua
  { bg: "#FBE4DC", mid: "#F3C1B1", accent: "#E39B82" }, // clay
];

/** FNV-1a — small, even, deterministic string spread. */
function hashSeed(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 — tiny seeded PRNG, plenty for avatar geometry. */
function prng(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A soft organic blob: points around a circle, radius jittered, smoothed
 * with quadratic segments through the midpoints — the classic blob curve. */
function blobPath(
  cx: number,
  cy: number,
  r: number,
  wobble: number,
  rnd: () => number,
  points = 6,
): string {
  const pts: Array<[number, number]> = [];
  const spin = rnd() * Math.PI * 2;
  for (let i = 0; i < points; i++) {
    const angle = spin + (i / points) * Math.PI * 2;
    const rr = r * (1 - wobble / 2 + rnd() * wobble);
    pts.push([cx + Math.cos(angle) * rr, cy + Math.sin(angle) * rr]);
  }
  const mid = (a: [number, number], b: [number, number]) =>
    `${((a[0] + b[0]) / 2).toFixed(2)} ${((a[1] + b[1]) / 2).toFixed(2)}`;
  const at = (p: [number, number]) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  let d = `M ${mid(pts[points - 1], pts[0])}`;
  for (let i = 0; i < points; i++) {
    const next = pts[(i + 1) % points];
    d += ` Q ${at(pts[i])} ${mid(pts[i], next)}`;
  }
  return `${d} Z`;
}

export interface BloomSpec {
  bg: string;
  mid: string;
  accent: string;
  blobA: string;
  blobB: string;
  ring: { cx: number; cy: number; r: number; stroke: string };
  dot: { cx: number; cy: number; r: number; fill: string };
}

/** The whole composition for one seed — pure data, ready for SVG. */
export function bloomSpec(seed: string): BloomSpec {
  const rnd = prng(hashSeed(seed));
  const palette = PALETTES[Math.floor(rnd() * PALETTES.length)];

  // The main blob hugs the center with a slight lean; the companion sits
  // opposite it, so every avatar reads as one soft clustered form.
  const leanA = rnd() * Math.PI * 2;
  const ax = 24 + Math.cos(leanA) * 4.5;
  const ay = 24 + Math.sin(leanA) * 4.5;
  const blobA = blobPath(ax, ay, 13.5 + rnd() * 3, 0.22, rnd, 6);

  const leanB = leanA + Math.PI * (0.7 + rnd() * 0.6);
  const bx = 24 + Math.cos(leanB) * 7;
  const by = 24 + Math.sin(leanB) * 7;
  const blobB = blobPath(bx, by, 7 + rnd() * 3.5, 0.28, rnd, 6);

  const ringAngle = rnd() * Math.PI * 2;
  const ring = {
    cx: +(24 + Math.cos(ringAngle) * 10).toFixed(2),
    cy: +(24 + Math.sin(ringAngle) * 10).toFixed(2),
    r: +(2.6 + rnd() * 2).toFixed(2),
    stroke: palette.accent,
  };
  const dot = {
    cx: +(24 + Math.cos(ringAngle + Math.PI) * 12).toFixed(2),
    cy: +(24 + Math.sin(ringAngle + Math.PI) * 12).toFixed(2),
    r: +(1.5 + rnd() * 1.1).toFixed(2),
    fill: palette.accent,
  };

  return { bg: palette.bg, mid: palette.mid, accent: palette.accent, blobA, blobB, ring, dot };
}
