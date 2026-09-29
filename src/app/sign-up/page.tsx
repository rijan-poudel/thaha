import type { Metadata } from "next";
import { MicroLabel } from "@/components/design/primitives";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: true },
};

export default function SignUpPage() {
  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> join the file
          </MicroLabel>
          <h1 className="display-2 mt-2">A student account, nothing more</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            No verification demanded at signup. Prove your campus later, when a
            badge should mean something.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <SignUpForm />
      </div>
    </main>
  );
}