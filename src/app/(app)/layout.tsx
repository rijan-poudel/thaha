import type { ReactNode } from "react";
import { SocialProvider } from "@/components/social/store";
import { AppShell } from "@/components/social/shell";
import { getSessionUser } from "@/lib/auth/session";

/**
 * The app world shares one client store (likes, saves, follows, reports,
 * the compose modal) and one persistent shell: sidebar + the horizontal
 * panel row. The shell lives HERE, not in the pages, so extra panels keep
 * their state while the anchor route navigates. `modal` is the
 * intercepting-route slot — an in-app navigation to /post/[id] renders the
 * thread floating over the current surface. The resolved session flows in
 * so profile surfaces can show the real account state (null renders the
 * demo persona).
 */
export default async function AppLayout({
  children,
  modal,
}: {
  children: ReactNode;
  modal?: ReactNode;
}) {
  const user = await getSessionUser();
  return (
    <SocialProvider
      session={
        user
          ? { displayName: user.displayName ?? user.email, email: user.email }
          : null
      }
    >
      <AppShell>{children}</AppShell>
      {modal}
    </SocialProvider>
  );
}
