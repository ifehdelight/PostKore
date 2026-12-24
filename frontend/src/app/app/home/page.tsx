import type { Metadata } from "next";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Eye,
  FileText,
  FolderGit2,
  Heart,
  Link2,
  ShieldCheck,
  Sparkles,
  SquarePen,
} from "lucide-react";
import Link from "next/link";
import { AppAnalytics } from "@/components/app-analytics";
import { AppGreeting } from "@/components/app-greeting";
import { AppWeekStrip } from "@/components/app-week-strip";
import { getCurrentUser } from "@/lib/auth";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  XIcon,
} from "@/components/platform-icons";

export const metadata: Metadata = {
  title: "Home",
};

// No platform connectors are wired yet, so the honest connected count is
// zero, no platform badge ever shows a connected dot, and no drafts are
// queued. Connected-only UI swaps in once real counts exist.
const connectedAccountCount: number = 0;
const connectedPlatformIds: ReadonlySet<string> = new Set();
const waitingCount: number = 0;
const queuedDrafts: ReadonlyArray<{ id: string; title: string }> = [];

const stripPlatforms = [
  { id: "x", label: "X", Icon: XIcon },
  { id: "instagram", label: "Instagram", Icon: InstagramIcon },
  { id: "linkedin", label: "LinkedIn", Icon: LinkedInIcon },
  { id: "threads", label: "Threads", Icon: ThreadsIcon },
  { id: "facebook", label: "Facebook", Icon: FacebookIcon },
] as const;

export default async function AppHomePage() {
  const user = await getCurrentUser();

  return (
    <div className="mx-auto w-full max-w-6xl">
      <AppGreeting username={user?.username} />

      {/* Social accounts strip */}
      <Link
        href="/app/profile#connected-accounts"
        data-app-card
        className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-black/[0.08] bg-white px-3.5 py-3 shadow-none"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`grid size-[34px] shrink-0 place-items-center rounded-full ${
              connectedAccountCount > 0
                ? "bg-emerald-50 text-emerald-600"
                : "bg-surface-accent text-primary"
            }`}
          >
            {connectedAccountCount > 0 ? (
              <Check className="size-[18px]" />
            ) : (
              <Link2 className="size-[18px]" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold whitespace-nowrap">
              {connectedAccountCount > 0
                ? "Socials linked"
                : "Link your socials"}
            </span>
            <span className="block text-xs whitespace-nowrap text-muted-foreground">
              {connectedAccountCount > 0
                ? `${connectedAccountCount} active`
                : "Tap to connect"}
            </span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="flex items-center -space-x-2"
          >
            {stripPlatforms.map((platform) => {
              const isConnected = connectedPlatformIds.has(platform.id);
              return (
                <span
                  key={platform.id}
                  title={platform.label}
                  className="relative grid size-7 place-items-center rounded-full border border-black/[0.12] bg-white shadow-none"
                >
                  <span>
                    <platform.Icon className="size-4" />
                  </span>
                  {isConnected && (
                    <span className="absolute right-0 bottom-0 size-2.5 rounded-full border border-white bg-emerald-500" />
                  )}
                </span>
              );
            })}
          </span>
          <ChevronRight
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
        </span>
      </Link>

      {connectedAccountCount > 0 ? (
        /* Today at a glance (connected state) */
        <section aria-labelledby="glance-heading" className="mt-5">
          <h2
            id="glance-heading"
            className="mb-2.5 text-base font-semibold tracking-tight"
          >
            Today at a glance
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <section
              data-app-card
              aria-label="Views"
              className="rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Views
                </h3>
                <Eye
                  aria-hidden="true"
                  className="size-[15px] shrink-0 text-muted-foreground"
                />
              </div>
              <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums">
                --
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Last updated: not available yet
              </p>
            </section>
            <section
              data-app-card
              aria-label="Likes"
              className="rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Likes
                </h3>
                <Heart
                  aria-hidden="true"
                  className="size-[15px] shrink-0 text-muted-foreground"
                />
              </div>
              <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums">
                --
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Last updated: not available yet
              </p>
            </section>
          </div>
        </section>
      ) : (
        /* Quick start (day one, nothing connected yet) */
        <section aria-labelledby="quick-start-heading" className="mt-5">
          <h2
            id="quick-start-heading"
            className="mb-2.5 text-base font-semibold tracking-tight"
          >
            Quick start
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/app/create"
              data-app-card
              className="rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none transition-[border-color,transform] duration-150 hover:border-primary/40 active:scale-[0.985]"
            >
              <span
                aria-hidden="true"
                className="grid size-[34px] place-items-center rounded-xl bg-surface-accent text-primary"
              >
                <SquarePen className="size-[18px]" />
              </span>
              <h3 className="mt-2.5 text-sm font-semibold">Write a post</h3>
              <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                Draft for your channels
              </p>
            </Link>
            <Link
              href="/app/create"
              data-app-card
              className="rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none transition-[border-color,transform] duration-150 hover:border-primary/40 active:scale-[0.985]"
            >
              <span
                aria-hidden="true"
                className="grid size-[34px] place-items-center rounded-xl bg-emerald-50 text-teal-600"
              >
                <FileText className="size-[18px]" />
              </span>
              <h3 className="mt-2.5 text-sm font-semibold">
                From a note or link
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                Original text stays intact
              </p>
            </Link>
          </div>
        </section>
      )}

      {/* Waiting for your approval */}
      <section
        data-app-card
        id="approval-queue"
        aria-labelledby="approval-heading"
        className="app-grid-texture mt-3 scroll-mt-20 rounded-2xl border border-[rgba(108,77,255,0.22)] bg-surface-accent p-4 shadow-none sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-xl bg-surface text-primary shadow-none"
            >
              <ShieldCheck className="size-[18px]" />
            </span>
            <h2
              id="approval-heading"
              className="text-[15px] leading-snug font-semibold"
            >
              Waiting for your approval
            </h2>
          </div>
          <span className="shrink-0 rounded-full border border-purple-200/80 bg-white px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-purple-700">
            {waitingCount} waiting
          </span>
        </div>

        <div className="mt-2">
          {waitingCount > 0 ? (
            <ul className="mt-3 space-y-2">
              {queuedDrafts.slice(0, 2).map((draft) => (
                <li key={draft.id}>
                  <Link
                    href="/app/library"
                    className="block rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 text-sm font-medium shadow-none"
                  >
                    {draft.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="text-sm leading-snug text-muted-foreground">
                Drafts stay here until you review and approve them.
              </p>
              <div
                aria-hidden="true"
                className="mt-3 space-y-1.5 rounded-xl border border-black/[0.08] bg-white px-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="size-4 shrink-0 rounded-full bg-black/[0.06]" />
                  <span className="h-2 w-2/3 rounded-full bg-black/[0.06]" />
                </div>
                <span className="ml-6 block h-2 w-2/5 rounded-full bg-black/[0.06]" />
              </div>
            </>
          )}
          <Link
            href="/app/create"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 py-2 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            Start a draft
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </div>
      </section>

      <AppWeekStrip />

      <AppAnalytics connectedCount={connectedAccountCount} />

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
            href="/app/profile"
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
            href="/app/profile#connected-accounts"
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
