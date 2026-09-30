// Proof-of-student token: a compact HMAC-signed blob. It carries ZERO
// identifying data — only the college slug the ID was checked against, a
// random pseudo id generated at verification time, and expiry. The holder's
// browser keeps it; the server cannot link it back to a person because no
// person-shaped data ever entered the system.
import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { verifySecret } from "./env";

export interface Proof {
  v: 1;
  /** college slug the ID was checked against */
  c: string;
  /** random per-verification pseudo id (rate limiting + felt dedup) */
  p: string;
  iat: number;
  exp: number;
}

/** 90 days — then prove yourself again. Re-proving is the point. */
export const PROOF_TTL_MS = 90 * 24 * 60 * 60 * 1000;

const enc = (buf: Buffer | string) =>
  Buffer.from(buf).toString("base64url");

function sign(data: string, secret: string): string {
  return enc(createHmac("sha256", secret).update(data).digest());
}

export function issueProof(college: string): { token: string; proof: Proof } {
  const secret = verifySecret();
  if (!secret) throw new Error("VERIFY_SECRET is not set — refusing to issue proof tokens in production.");
  const now = Date.now();
  const proof: Proof = { v: 1, c: college, p: randomUUID(), iat: now, exp: now + PROOF_TTL_MS };
  const body = enc(JSON.stringify(proof));
  return { token: `${body}.${sign(body, secret)}`, proof };
}

/** Returns the proof when the token is genuine and unexpired; null otherwise. */
export function readProof(token: string | null | undefined): Proof | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const secret = verifySecret();
  if (!secret) return null;
  const expected = sign(body, secret);
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const proof = JSON.parse(Buffer.from(body, "base64url").toString()) as Proof;
    if (proof.v !== 1 || typeof proof.c !== "string" || typeof proof.p !== "string") return null;
    if (typeof proof.exp !== "number" || proof.exp < Date.now()) return null;
    return proof;
  } catch {
    return null;
  }
}

/** Extracts the bearer proof from an Authorization header value. */
export function proofFromHeader(header: string | null): Proof | null {
  if (!header) return null;
  const [scheme, value] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !value) return null;
  return readProof(value);
}
