import type { Metadata } from "next";
import { MicroLabel } from "@/components/design/primitives";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset your password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> recovery
          </MicroLabel>
          <h1 className="display-2 mt-2">Losing your key is common</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            Enter the email on the account and we&apos;ll send a one-time reset link.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <ForgotPasswordForm />
      </div>
    </main>
  );
}