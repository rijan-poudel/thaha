import { NextResponse } from "next/server";
import { issueProof } from "@/lib/token";
import { verifySecret } from "@/lib/env";
import { getCollege } from "@/lib/data/colleges";
import { rateLimit, getRequestFingerprint } from "@/lib/rate-limit";

export const runtime = "nodejs";

/**
 * Issues a proof-of-student token. The request body carries NO identity —
 * only the college slug, the on-device OCR score (an integer), scan timing,
 * and an empty honeypot field. The ID image itself never leaves the browser,
 * so there is nothing here to store, leak, or subpoena.
 */
export async function POST(request: Request) {
  const secret = verifySecret();
  if (!secret) {
    return NextResponse.json(
      { error: "verification is not configured on this server (VERIFY_SECRET missing)" },
      { status: 500 },
    );
  }

  const ip = await getRequestFingerprint();
  const rl = rateLimit(`verify:${ip}`, 10, 60 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "too many scans from this network — come back in a bit" },
      { status: 429, headers: { "retry-after": String(rl.retryAfterSeconds) } },
    );
  }

  const body = (await request.json().catch(() => null)) as
    | { college?: string; score?: number; ms?: number; hp?: string }
    | null;
  if (!body) return NextResponse.json({ error: "malformed request" }, { status: 400 });

  // honeypot: real users never fill this; scripted abuse does
  if (body.hp) return NextResponse.json({ error: "verification refused" }, { status: 400 });

  const college = getCollege(String(body.college ?? ""));
  if (!college) return NextResponse.json({ error: "unknown college" }, { status: 400 });

  const score = Number(body.score);
  const ms = Number(body.ms);
  if (!Number.isFinite(score) || score < 1) {
    return NextResponse.json(
      { error: `couldn't find "${college.shortName}" on that card — better light, flatter angle, try again` },
      { status: 422 },
    );
  }
  // a real scan (photo + wasm OCR) cannot plausibly beat this
  if (!Number.isFinite(ms) || ms < 1500) {
    return NextResponse.json({ error: "that scan was too fast to be real" }, { status: 422 });
  }

  const { token, proof } = issueProof(college.slug);
  return NextResponse.json({ token, exp: proof.exp, college: college.slug });
}
