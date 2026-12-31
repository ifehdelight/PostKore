import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  AppBottomTabs,
  AppSettingsNav,
  AppSidebarNav,
} from "@/components/app-nav";
import { AppLogoLink } from "@/components/app-logo-link";
import { NotificationBell } from "@/components/notification-bell";
import { AppAccountCard } from "@/components/app-account-card";
import { AppAvatar } from "@/components/app-avatar";
import { WorkspaceProvider } from "@/components/workspace-provider";
import { readWorkspaceForUser } from "@/lib/app-workspace-server";
import { getCurrentUser } from "@/lib/auth";

// TEMP: remove temporary homepage preview link once live signup is fixed.
// The shell stays reachable without a session (calm empty states, no forged
// cookies) so the UI can be reviewed while signup debugging is paused.
// Signed-in users without a username still go to onboarding, and every API
// route keeps its existing server-side guards. Remove this note (and the
// /signup link) once live signup works end to end.
export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  if (user && !user.username) {
    const pathname = (await headers()).get("x-pathname") ?? "/app/home";
    redirect(`/onboarding/username?next=${encodeURIComponent(pathname)}`);
  }

  const initialWorkspace = user ? await readWorkspaceForUser(user.id) : null;
  const currentPath = (await headers()).get("x-pathname") ?? "";
  const isCreateRoute = currentPath === "/app/create";
  const mainBottomPadding = isCreateRoute ? "pb-24 sm:pb-28" : "pb-28 sm:pb-32";

  return (
    <WorkspaceProvider hasSession={!!user} initialState={initialWorkspace}>
    <div className="flex w-full min-h-dvh overflow-x-clip bg-background">
      {/* Desktop sidebar */}
      <aside
        className={`sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-[rgba(15,10,40,0.08)] bg-surface px-4 py-5 ${
          isCreateRoute ? "lg:hidden" : "lg:flex"
        }`}
      >
        <Link
          href="/app/home"
          className="flex items-center gap-2 px-1"
          aria-label="PostKore home"
        >
          <span
            aria-hidden="true"
            className="block size-9 shrink-0 overflow-hidden rounded-[24%]"
          >
            <Image
              src="/brand/app-icons/icon-192.png"
              alt=""
              width={36}
              height={36}
              className="size-full object-cover"
            />
          </span>
          <span className="text-lg font-bold tracking-[-0.03em] whitespace-nowrap">
            PostKore
          </span>
        </Link>

        <div className="mt-8">
          <AppSidebarNav />
        </div>

        <div className="mt-auto flex flex-col gap-4">
          <AppSettingsNav />
          <AppAccountCard
            username={user?.username ?? null}
            email={user?.email ?? null}
          />
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar (hidden on Create: the composer owns its header) */}
        {!isCreateRoute && (
        <header className="sticky top-0 z-50 border-b border-[rgba(15,10,40,0.08)] bg-background/85 backdrop-blur-xl lg:hidden">
          <div className="flex h-[52px] items-center gap-2 px-3 sm:px-4">
            <AppLogoLink />
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <NotificationBell />
              <AppAvatar username={user?.username ?? null} />
            </div>
          </div>
        </header>

        )}

        <main
          id="main-content"
          className={`flex-1 px-3 pt-4 sm:px-4 ${mainBottomPadding}`}
        >
          {children}
        </main>

        {/* Mobile bottom tab bar (hidden on Create: its action bar docks at bottom-0) */}
        {!isCreateRoute && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[rgba(15,10,40,0.08)] bg-surface/95 backdrop-blur-xl lg:hidden">
            <AppBottomTabs />
          </div>
        )}
      </div>
    </div>
    </WorkspaceProvider>
  );
}
