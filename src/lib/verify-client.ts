"use client";

// The verification contract, in one file:
//   1. The ID image is decoded into a canvas in THIS tab. It is never sent
//      anywhere — no fetch, no upload, no storage. The network tab proves it.
//   2. OCR (tesseract.js) reads the image in-browser and we look for the
//      college's own name on the card.
//   3. Only the SCORE — a small integer — and timing travel to the server,
//      which issues a signed proof token carrying nothing but the college
//      slug, a random pseudo id, and an expiry.
//   4. The image blob is revoked and the canvas zeroed. Burned on read.

import type { College } from "./data/types";

export interface StoredProof {
  token: string;
  college: string;
  exp: number;
}

const KEY = "thaha.proof.v1";

// A tiny reactive store around localStorage. Components read the proof via
// useSyncExternalStore(subscribeProof, getProofSnapshot, getServerProof)
// so the nav/wall/composer update the moment a proof is claimed or burned —
// no effects, no hydration mismatches.
let cachedProof: StoredProof | null | undefined;
const listeners = new Set<() => void>();

function notify() {
  for (const l of listeners) l();
}

export function subscribeProof(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getProofSnapshot(): StoredProof | null {
  if (cachedProof === undefined) cachedProof = loadProof();
  return cachedProof;
}

export function getServerProofSnapshot(): StoredProof | null {
  return null;
}

export function loadProof(): StoredProof | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const proof = JSON.parse(raw) as StoredProof;
    if (!proof?.token || proof.exp < Date.now()) {
      window.localStorage.removeItem(KEY);
      return null;
    }
    return proof;
  } catch {
    return null;
  }
}

export function saveProof(proof: StoredProof): void {
  cachedProof = proof;
  window.localStorage.setItem(KEY, JSON.stringify(proof));
  notify();
}

export function clearProof(): void {
  cachedProof = null;
  window.localStorage.removeItem(KEY);
  notify();
}

export interface ScanResult {
  /** 0 = no match, 1 = indirect (university + student-card words), 2 = direct (college name on card) */
  score: number;
  ms: number;
  previewUrl: string; // object URL for the local preview; caller revokes it
}

export interface ScanProgress {
  stage: "preparing" | "reading" | "matching" | "done";
  progress: number; // 0..1 within the OCR stage
}

const STOP_WORDS = new Set(["college", "institute", "campus", "of", "the", "science", "sciences"]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const UNIVERSITY_TOKENS: Record<string, string[]> = {
  TU: ["tribhuvan"],
  PU: ["pokhara university", "pokhara"],
  "PU (Purbanchal)": ["purbanchal", "purwanchal"],
  MWU: ["midwest"],
};

const CARD_WORDS = ["student", "identity", "id card", "admit", "exam", "registration", "roll", "enroll"];

/** Reads the college's own name off the OCR text. Pure function — testable. */
export function matchScore(ocrText: string, college: College): number {
  const hay = normalize(ocrText);
  if (!hay) return 0;
  const name = normalize(college.name);
  const short = normalize(college.shortName);

  if (name && hay.includes(name)) return 2;
  if (short.length >= 4 && hay.includes(short)) return 2;

  const words = name.split(" ").filter((w) => w.length > 3 && !STOP_WORDS.has(w));
  if (words.length > 0) {
    const hits = words.filter((w) => hay.includes(w)).length;
    const ratio = hits / words.length;
    if (ratio >= 0.6) return 2;
    if (ratio >= 0.34) return 1;
  }

  const uniWords = UNIVERSITY_TOKENS[college.university] ?? [];
  if (uniWords.some((w) => hay.includes(w)) && CARD_WORDS.some((w) => hay.includes(w))) {
    return 1;
  }
  return 0;
}

/** Grayscale + contrast preprocess — photocopy mode, better OCR. */
async function toPhotocopy(file: File): Promise<{ canvas: HTMLCanvasElement; previewUrl: string }> {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1200;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: false });
  if (!ctx) throw new Error("canvas unavailable");
  ctx.filter = "grayscale(1) contrast(1.55) brightness(1.05)";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const previewUrl = canvas.toDataURL("image/jpeg", 0.6);
  return { canvas, previewUrl };
}

export async function scanId(
  file: File,
  college: College,
  onProgress?: (p: ScanProgress) => void,
): Promise<ScanResult> {
  const started = Date.now();
  onProgress?.({ stage: "preparing", progress: 0 });
  const { canvas, previewUrl } = await toPhotocopy(file);

  onProgress?.({ stage: "reading", progress: 0 });
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    logger: (m: { status: string; progress: number }) => {
      if (m.status === "recognizing text") onProgress?.({ stage: "reading", progress: m.progress });
    },
  });
  let text = "";
  try {
    const { data } = await worker.recognize(canvas);
    text = data.text ?? "";
  } finally {
    await worker.terminate();
  }

  onProgress?.({ stage: "matching", progress: 1 });
  const score = matchScore(text, college);
  onProgress?.({ stage: "done", progress: 1 });

  // burn: zero the canvas and drop the reference; caller revokes the preview
  const ctx = canvas.getContext("2d");
  ctx?.clearRect(0, 0, canvas.width, canvas.height);
  canvas.width = 0;
  canvas.height = 0;

  return { score, ms: Date.now() - started, previewUrl };
}

/** Calls the server for a proof token. Sends ONLY the score + timing. */
export async function claimProof(
  college: string,
  result: { score: number; ms: number },
  honeypot: string = "",
): Promise<StoredProof> {
  const res = await fetch("/api/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ college, score: result.score, ms: result.ms, hp: honeypot }),
  });
  const data = (await res.json().catch(() => null)) as { token?: string; exp?: number; error?: string } | null;
  if (!res.ok || !data?.token || !data.exp) {
    throw new Error(data?.error ?? "the scanner refused — try again");
  }
  const proof: StoredProof = { token: data.token, college, exp: data.exp };
  saveProof(proof);
  return proof;
}
