import type { Metadata } from "next";
import { MicroLabel } from "@/components/design/primitives";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: true },
};

export default function SignInPage() {
  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> account
          </MicroLabel>
          <h1 className="display-2 mt-2">Welcome back to the file</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            Your reviews carry the same weight your campus does. Sign in to add
            truth, verify, and keep the file honest.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <SignInForm />
      </div>
    </main>
  );
}