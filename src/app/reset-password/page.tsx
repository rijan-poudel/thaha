import type { Metadata } from "next";
import { MicroLabel } from "@/components/design/primitives";
import ResetPasswordForm from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "New password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  // Direct email-link entry: `code` appears in the query. When the user came
  // through /auth/callback the recovery session already exists.
  const code = typeof sp.code === "string" ? sp.code : "";
  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> recovery
          </MicroLabel>
          <h1 className="display-2 mt-2">Set a new key</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            Choose something you&apos;ll remember and that no one will guess. The
            old one stops working immediately.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <ResetPasswordForm code={code} />
      </div>
    </main>
  );
}