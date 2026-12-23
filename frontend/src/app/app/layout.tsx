import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import {
  AppBottomTabs,
  AppSettingsNav,
  AppSidebarNav,
} from "@/components/app-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { getCurrentUser } from "@/lib/auth";

// TEMP: remove temporary homepage preview link once live signup is fixed.
// Read-only preview logic: signed-in users without a username still go to
// onboarding, but a missing session renders calm sample/empty states with a
// Preview pill instead of redirecting. No cookies are forged and every API
// route keeps its existing server-side guards; remove this branch (and the
// /signup link) once live signup works end to end.
export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  if (user && !user.username) {
    const pathname = (await headers()).get("x-pathname") ?? "/app/home";
    redirect(`/onboarding/username?next=${encodeURIComponent(pathname)}`);
  }

  const isPreview = !user;
  const displayName = user?.username ? `@${user.username}` : null;

  return (
    <div className="flex w-full min-h-dvh overflow-x-clip bg-background">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-[rgba(15,10,40,0.08)] bg-surface px-4 py-5 lg:flex dark:border-[rgba(255,255,255,0.10)]">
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
          <div className="rounded-3xl border border-[rgba(15,10,40,0.08)] bg-background p-4 shadow-none dark:border-[rgba(255,255,255,0.10)]">
            {isPreview ? (
              <>
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  Preview mode
                </span>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  Read only sample states. Sign up to build your workspace.
                </p>
                <div className="mt-3.5 flex gap-2">
                  <Link
                    href="/login"
                    className="inline-flex h-9 flex-1 items-center justify-center rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-3 text-[13px] font-semibold whitespace-nowrap transition-colors hover:border-primary/50 dark:border-[rgba(255,255,255,0.16)]"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-primary px-3 text-[13px] font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-hover"
                  >
                    Sign up
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="truncate text-sm font-semibold">{displayName}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {user?.email}
                </p>
                <form action="/api/auth/logout" method="post" className="mt-3.5">
                  <button
                    type="submit"
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-3 text-[13px] font-semibold whitespace-nowrap transition-colors hover:border-primary/50 dark:border-[rgba(255,255,255,0.16)]"
                  >
                    <LogOut aria-hidden="true" className="size-4 shrink-0" />
                    Log out
                  </button>
                </form>
              </>
            )}
            <div className="mt-3.5 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Appearance
              </span>
              <ThemeToggle variant="landing" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-40 border-b border-[rgba(15,10,40,0.08)] bg-background/85 backdrop-blur-xl lg:hidden dark:border-[rgba(255,255,255,0.10)]">
          <div className="flex h-14 items-center gap-2 px-4">
            <Link
              href="/app/home"
              className="flex shrink-0 items-center gap-2"
              aria-label="PostKore home"
            >
              <span
                aria-hidden="true"
                className="block size-8 shrink-0 overflow-hidden rounded-[24%]"
              >
                <Image
                  src="/brand/app-icons/icon-192.png"
                  alt=""
                  width={32}
                  height={32}
                  className="size-full object-cover"
                />
              </span>
              <span className="text-base font-bold tracking-[-0.03em] whitespace-nowrap">
                PostKore
              </span>
            </Link>
            {isPreview && (
              <span className="ml-1 inline-flex shrink-0 items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-primary">
                Preview
              </span>
            )}
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <ThemeToggle variant="landing" />
              {isPreview ? (
                <Link
                  href="/signup"
                  className="inline-flex h-9 items-center rounded-full bg-primary px-3.5 text-[13px] font-semibold whitespace-nowrap text-primary-foreground"
                >
                  Sign up
                </Link>
              ) : (
                <>
                  <Link
                    href="/app/profile"
                    className="inline-flex h-9 items-center rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-3 text-[13px] font-semibold whitespace-nowrap dark:border-[rgba(255,255,255,0.16)]"
                  >
                    {displayName}
                  </Link>
                  <form action="/api/auth/logout" method="post">
                    <button
                      type="submit"
                      aria-label="Log out"
                      className="grid size-9 cursor-pointer place-items-center rounded-full border border-[rgba(15,10,40,0.12)] bg-surface text-muted-foreground transition-colors hover:text-foreground dark:border-[rgba(255,255,255,0.16)]"
                    >
                      <LogOut aria-hidden="true" className="size-4" />
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 pb-28 lg:pb-12">
          {children}
        </main>

        {/* Mobile bottom tab bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[rgba(15,10,40,0.08)] bg-surface/95 backdrop-blur-xl lg:hidden dark:border-[rgba(255,255,255,0.10)]">
          <AppBottomTabs />
        </div>
      </div>
    </div>
  );
}
