import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/forms";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <div className="authCard">
      <h1 className="authTitle">Set a new password.</h1>
      <p className="authSub">
        Pick something at least 8 characters long. This only works from a
        fresh reset link.
      </p>
      <ResetPasswordForm />
    </div>
  );
}
