import type { Metadata } from "next";
import { ChevronRight, FolderGit2, Sparkles } from "lucide-react";
import Link from "next/link";
import { AppAnalytics } from "@/components/app-analytics";
import { AppGreeting } from "@/components/app-greeting";
import { AppWeekStrip } from "@/components/app-week-strip";
import { HomeWorkspace } from "@/components/home-workspace";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Home",
};

export default async function AppHomePage() {
  const user = await getCurrentUser();
  const greetingName = user?.displayUsername ?? user?.username ?? null;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <AppGreeting username={greetingName} />

      <HomeWorkspace />

      <AppWeekStrip />

      <AppAnalytics />

      {/* Voice and sources */}
      <section aria-labelledby="voice-heading" className="mt-5">
        <h2
          id="voice-heading"
          className="mb-2.5 text-base font-semibold tracking-tight"
        >
          {"Voice & sources"}
        </h2>
        <div
          data-app-card
          className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-none"
        >
          <Link
            href="/app/profile#voice"
            className="flex items-center gap-3 px-3.5 py-3"
          >
            <span
              aria-hidden="true"
              className="grid size-[34px] shrink-0 place-items-center rounded-xl bg-surface-accent text-primary"
            >
              <Sparkles className="size-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">
                Writing voice
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                Inspect or reset saved memory
              </span>
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
          </Link>
          <Link
            href="/app/profile#sources"
            className="flex items-center gap-3 border-t border-black/[0.08] px-3.5 py-3"
          >
            <span
              aria-hidden="true"
              className="grid size-[34px] shrink-0 place-items-center rounded-xl bg-surface-muted text-foreground/70"
            >
              <FolderGit2 className="size-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">
                Workspace sources
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                GitHub, GitLab, Google Drive
              </span>
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
          </Link>
        </div>
      </section>
    </div>
  );
}
