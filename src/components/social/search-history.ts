"use client";

import { useSyncExternalStore } from "react";

/**
 * Recent searches — the small memory that makes the search page feel
 * lived-in. Recorded when a query is committed (Enter), deduped
 * case-insensitively, newest first, capped. Same external-store pattern
 * as prefs.ts and persisted.ts: server snapshot is empty, so SSR renders
 * nothing and the history snaps in after mount.
 */

const KEY = "thaha:searches";
const CAP = 6;

function safeGet(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

// Single-slot cache keyed by the raw string — a fresh parse per call
// would loop useSyncExternalStore forever.
let cache: { raw: string; parsed: string[] } | null = null;

function getSnapshot(): string[] {
  const raw = safeGet().join("\u0000");
  if (cache && cache.raw === raw) return cache.parsed;
  const parsed = safeGet();
  cache = { raw, parsed };
  return parsed;
}

// One shared empty list — getServerSnapshot must return the same
// reference on every call or React treats the store as never-settling.
const EMPTY: string[] = [];

function getServerSnapshot(): string[] {
  return EMPTY;
}

function subscribe(callback: () => void) {
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(`thaha:${KEY}`, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(`thaha:${KEY}`, handler);
  };
}

export function useRecentSearches(): string[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function write(list: string[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, CAP)));
  } catch {
    // Private mode: history just lives for this session.
  }
  window.dispatchEvent(new Event(`thaha:${KEY}`));
}

/** Commit a query — deduped case-insensitively against the front. */
export function rememberSearch(query: string): void {
  const q = query.trim();
  if (!q) return;
  const lower = q.toLowerCase();
  write([q, ...getSnapshot().filter((item) => item.toLowerCase() !== lower)]);
}

export function removeSearch(query: string): void {
  write(getSnapshot().filter((item) => item !== query));
}

export function clearSearches(): void {
  write([]);
}
