"use server";

import { redirect } from "next/navigation";
import { DIMENSIONS } from "@/lib/data/dimensions";
import { submitReview } from "@/lib/data/reviews-service";
import { getRequestFingerprint, rateLimit } from "@/lib/rate-limit";
import { loggers } from "@/lib/observability/logger";

export interface ContributeState {
  error: string | null;
}

export async function submitReviewAction(
  _prev: ContributeState,
  formData: FormData,
): Promise<ContributeState> {
  // A public form with a session check is still a public form: cap submissions
  // per caller so one client cannot flood the moderation queue.
  const ip = await getRequestFingerprint();
  const limit = rateLimit(`review:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.ok) {
    loggers.ingest.warn("review submission rate limited", { retryAfter: limit.retryAfterSeconds });
    return { error: `Too many submissions from this connection. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minute(s).` };
  }

  const dimensionScores: Record<string, number> = {};
  for (const d of DIMENSIONS) {
    const raw = formData.get(`dim:${d.id}`);
    if (raw !== null) {
      const v = Number(raw);
      if (Number.isFinite(v)) dimensionScores[d.id] = v;
    }
  }

  const res = await submitReview({
    collegeId: String(formData.get("collegeId") ?? ""),
    programId: String(formData.get("programId") ?? ""),
    batch: String(formData.get("batch") ?? ""),
    paidFees: String(formData.get("paidFees") ?? ""),
    text: String(formData.get("text") ?? ""),
    wishIKnew: String(formData.get("wishIKnew") ?? ""),
    dimensionScores,
  });

  if (!res.ok) return { error: res.error };
  // The param is the new review's id, not a college — name it for what it is.
  redirect(`/contribute/confirmation?review=${encodeURIComponent(res.reviewId)}`);
}