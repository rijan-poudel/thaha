import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/forms";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: true },
};

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  const sp = await searchParams;
  const emailConfirmed = sp.email === "1";

  return (
    <div className="authCard">
      <h1 className="authTitle">Welcome back.</h1>
      <p className="authSub">
        Sign in to post reviews, reply to the campus, and keep the advice honest.
      </p>
      {emailConfirmed && (
        <p className="formNotice notice">
          Your email is confirmed — sign in to continue.
        </p>
      )}
      <SignInForm />
    </div>
  );
}
