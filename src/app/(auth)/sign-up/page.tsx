import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/forms";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: true },
};

export default function SignUpPage() {
  return (
    <div className="authCard">
      <h1 className="authTitle">Join the campus.</h1>
      <p className="authSub">
        You have lived the consequences — fees, attendance, hostels, results.
        Tell the juniors what to do and why.
      </p>
      <SignUpForm />
    </div>
  );
}
