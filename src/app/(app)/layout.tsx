import type { ReactNode } from "react";
import { SocialProvider } from "@/components/social/store";
import { AppShell } from "@/components/social/shell";

/**
 * The app world shares one client store (likes, saves, follows, reports,
 * the compose modal) and one persistent shell: sidebar + the horizontal
 * panel row. The shell lives HERE, not in the pages, so extra panels keep
 * their state while the anchor route navigates. `modal` is the
 * intercepting-route slot — an in-app navigation to /post/[id] renders the
 * thread floating over the current surface.
 */
export default function AppLayout({
  children,
  modal,
}: {
  children: ReactNode;
  modal?: ReactNode;
}) {
  return (
    <SocialProvider>
      <AppShell>{children}</AppShell>
      {modal}
    </SocialProvider>
  );
}
