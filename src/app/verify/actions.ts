"use server";

import { redirect } from "next/navigation";
import { requestVerification } from "@/lib/data/reviews-service";
import { getRequestFingerprint, rateLimit } from "@/lib/rate-limit";
import { loggers } from "@/lib/observability/logger";

export interface VerifyState {
  error: string | null;
}

export async function requestVerificationAction(
  _prev: VerifyState,
  formData: FormData,
): Promise<VerifyState> {
  const ip = await getRequestFingerprint();
  const limit = rateLimit(`verify:${ip}`, 3, 60 * 60 * 1000);
  if (!limit.ok) {
    loggers.verification.warn("verification request rate limited", {
      retryAfter: limit.retryAfterSeconds,
    });
    return { error: `Too many verification requests from this connection. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minute(s).` };
  }

  const res = await requestVerification({
    kind: String(formData.get("kind") ?? "student") === "alumni" ? "alumni" : "student",
    programId: String(formData.get("programId") ?? ""),
    batch: String(formData.get("batch") ?? ""),
    evidenceNote: String(formData.get("evidenceNote") ?? ""),
  });

  if (!res.ok) return { error: res.error };
  redirect("/verify/confirmation");
}