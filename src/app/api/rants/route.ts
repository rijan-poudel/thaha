import { NextResponse } from "next/server";
import { proofFromHeader } from "@/lib/token";
import { getCollege } from "@/lib/data/colleges";
import { createRant, listRants, storageMode } from "@/lib/store";
import type { Mood } from "@/lib/data/types";
import { rateLimit, getRequestFingerprint } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const college = new URL(request.url).searchParams.get("college") ?? undefined;
  try {
    const rants = await listRants(college ?? undefined);
    return NextResponse.json({ rants, mode: storageMode() });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "wall read failed" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const proof = proofFromHeader(request.headers.get("authorization"));
  if (!proof) {
    return NextResponse.json(
      { error: "the wall only takes verified students", code: "unverified" },
      { status: 401 },
    );
  }

  const rlPseudo = rateLimit(`rant:${proof.p}`, 5, 24 * 60 * 60 * 1000);
  if (!rlPseudo.ok) {
    return NextResponse.json(
      { error: "five screams a day per student. even you need to hydrate." },
      { status: 429 },
    );
  }
  const ip = await getRequestFingerprint();
  const rlIp = rateLimit(`rantip:${ip}`, 40, 24 * 60 * 60 * 1000);
  if (!rlIp.ok) {
    return NextResponse.json({ error: "this network is screaming too much" }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as
    | { college?: string; body?: string; mood?: string }
    | null;
  if (!body?.college || !body.body || !body.mood) {
    return NextResponse.json({ error: "a rant needs words and a mood" }, { status: 400 });
  }
  if (body.college !== proof.c) {
    return NextResponse.json(
      { error: "your proof is for another college — re-verify" },
      { status: 403 },
    );
  }
  if (!getCollege(body.college)) {
    return NextResponse.json({ error: "unknown college" }, { status: 400 });
  }

  try {
    const rant = await createRant(
      { college: body.college, body: body.body, mood: body.mood as Mood },
      proof.p,
    );
    return NextResponse.json({ rant }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "the wall refused that one" },
      { status: 400 },
    );
  }
}

