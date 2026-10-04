import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forms";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <div className="authCard">
      <h1 className="authTitle">Forgot your password?</h1>
      <p className="authSub">
        Enter your email and we will send a reset link. The reply is the same
        whether or not the address has an account.
      </p>
      <ForgotPasswordForm />
    </div>
  );
}
