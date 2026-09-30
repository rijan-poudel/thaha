import { NextResponse } from "next/server";
import { proofFromHeader } from "@/lib/token";
import { addFelt } from "@/lib/store";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** Presses "felt." on a rant — the highlighter reaction. One per pseudo per rant. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const proof = proofFromHeader(request.headers.get("authorization"));
  if (!proof) {
    return NextResponse.json(
      { error: "felt marks are for verified students", code: "unverified" },
      { status: 401 },
    );
  }

  const rl = rateLimit(`felt:${proof.p}`, 40, 60 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json({ error: "slow down — the highlighter needs a refill" }, { status: 429 });
  }

  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { line?: number };
  const line = Number.isFinite(body.line) ? Math.max(-1, Math.min(30, Math.trunc(Number(body.line)))) : -1;

  try {
    const result = await addFelt(id, proof.p, line);
    if (!result) {
      return NextResponse.json({ error: "you already felt this one", code: "already" }, { status: 409 });
    }
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "felt failed" },
      { status: 400 },
    );
  }
}
