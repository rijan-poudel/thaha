"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { setReviewModeration } from "@/lib/data/reviews-service";

const ACTION = z.enum(["approve", "reject", "hide"]);

export type ModerationFormState = { error: string | null };

/** Publishes / rejects / hides a queued review. gated by requireAdmin. */
export async function moderateReviewAction(
  _prev: ModerationFormState,
  formData: FormData,
): Promise<ModerationFormState> {
  // Gate here AND inside setReviewModeration. The service re-checks the role
  // itself, so a future caller that forgets this line still cannot moderate.
  await requireAdmin();

  const rawAction = String(formData.get("action") ?? "");
  const reviewId = String(formData.get("reviewId") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();

  const action = ACTION.safeParse(rawAction);
  if (!reviewId || !action.success) return { error: "Invalid moderation request." };

  // The audit actor is resolved server-side from the session, never passed in.
  const res = await setReviewModeration(reviewId, action.data, note || undefined);
  if (!res.ok) return { error: res.error };

  revalidatePath("/admin");
  return { error: null };
}