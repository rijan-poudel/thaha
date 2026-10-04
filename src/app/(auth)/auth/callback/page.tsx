import type { Metadata } from "next";
import AuthCallback from "@/components/auth/callback";

export const metadata: Metadata = {
  title: "Confirming your link",
  robots: { index: false, follow: false },
};

export default async function AuthCallbackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const code = typeof sp.code === "string" ? sp.code : "";
  const rawNext = typeof sp.next === "string" ? sp.next : "";
  // Same-origin only. A leading `//` is protocol-relative (//evil.com) and a
  // leading `/\` is normalised to `//` by several clients — both would send the
  // freshly authenticated user off-site, so they are rejected outright.
  const next =
    /^\/(?![/\\])/.test(rawNext) && !rawNext.includes("\\") && !rawNext.includes("://")
      ? rawNext
      : "/profile";
  return (
    <div className="authCard">
      <h1 className="authTitle">Confirming your link.</h1>
      <p className="authSub">One moment — exchanging it for a session.</p>
      <AuthCallback code={code} next={next} />
    </div>
  );
}
