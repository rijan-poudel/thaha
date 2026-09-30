import { NextResponse } from "next/server";
import { flagRant } from "@/lib/store";
import { rateLimit, getRequestFingerprint } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** Reports a rant. Five flags bury it. No comment, no form — a stamp and done. */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ip = await getRequestFingerprint();
  const rl = rateLimit(`flag:${ip}`, 20, 24 * 60 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json({ error: "too many reports from this network" }, { status: 429 });
  }

  const { id } = await params;
  try {
    const result = await flagRant(id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "report failed" },
      { status: 400 },
    );
  }
}
