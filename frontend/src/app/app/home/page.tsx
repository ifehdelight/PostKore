import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarDays,
  ChartLine,
  Check,
  Clock,
  Eye,
  FilePen,
  Heart,
  Library,
  Lightbulb,
  Link2,
  MessageSquareText,
  PenLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { AppGreeting } from "@/components/app-greeting";
import { getCurrentUser } from "@/lib/auth";
import {
  FacebookIcon,
  GitHubIcon,
  GitLabIcon,
  GoogleDriveIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  XIcon,
} from "@/components/platform-icons";
import {
  appCardClassName,
  appInnerRowClassName,
} from "@/components/app-placeholder";

export const metadata: Metadata = {
  title: "Home",
};

const cardClassName = `${appCardClassName} h-full`;
const rowClassName = appInnerRowClassName;

const publishingPlatforms = [
  { name: "X", note: "Posts and multi-post threads", Icon: XIcon },
  {
    name: "Instagram Professional",
    note: "Business and Creator accounts only",
    Icon: InstagramIcon,
  },
  { name: "LinkedIn", note: "Text, image and link posts", Icon: LinkedInIcon },
  {
    name: "Facebook Pages",
    note: "Pages only, not personal profiles",
    Icon: FacebookIcon,
  },
  { name: "Threads", note: "Text sequences and media", Icon: ThreadsIcon },
] as const;

const sourcePlatforms = [
  {
    name: "GitHub",
    note: "Read only source for project ideas",
    Icon: GitHubIcon,
  },
  {
    name: "GitLab",
    note: "Read only source for project ideas",
    Icon: GitLabIcon,
  },
  {
    name: "Google Drive",
    note: "Media import for your Library",
    Icon: GoogleDriveIcon,
  },
] as const;

const createModes = [
  {
    title: "Create for me",
    body: "Start from an idea and generate platform ready content.",
    Icon: Sparkles,
  },
  {
    title: "Help me write",
    body: "Improve your own draft while its meaning stays intact.",
    Icon: PenLine,
  },
  {
    title: "Work with my ideas",
    body: "Turn rough thoughts into clear, usable content.",
    Icon: Lightbulb,
  },
] as const;

// No platform connectors are wired yet, so the honest count is zero and
// no platform badge ever shows a connected dot.
const connectedAccountCount: number = 0;
const connectedPlatformIds: ReadonlySet<string> = new Set();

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

      {/* Connected accounts strip */}
      <Link
        href="/app/profile#connected-accounts"
        data-app-card
        className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-black/[0.08] bg-white px-3.5 py-3 shadow-none"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className={`grid size-9 shrink-0 place-items-center rounded-full ${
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
            <span className="block truncate text-sm font-semibold">
              {connectedAccountCount > 0
                ? "Looking good"
                : "Connect accounts"}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {connectedAccountCount > 0
                ? `${connectedAccountCount} active ${connectedAccountCount === 1 ? "account" : "accounts"}`
                : "No accounts linked yet"}
            </span>
          </span>
        </span>
        <span
          aria-hidden="true"
          className="flex shrink-0 items-center -space-x-2.5"
        >
          {stripPlatforms.map((platform) => {
            const isConnected = connectedPlatformIds.has(platform.id);
            return (
              <span
                key={platform.id}
                title={platform.label}
                className="relative grid size-8 place-items-center rounded-full border border-black/10 bg-white shadow-none"
              >
                <span className={isConnected ? "" : "opacity-55"}>
                  <platform.Icon className="size-4" />
                </span>
                {isConnected && (
                  <span className="absolute right-0 bottom-0 size-2.5 rounded-full border border-white bg-emerald-500" />
                )}
              </span>
            );
          })}
        </span>
      </Link>

      {/* Today at a glance */}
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
              Connect an account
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
              Connect an account
            </p>
          </section>
        </div>
      </section>

      {/* Approval-first queue */}
      <section
        data-app-card
        id="approval-queue"
        aria-labelledby="approval-heading"
        className="app-grid-texture mt-3 scroll-mt-20 rounded-2xl border border-[rgba(108,77,255,0.22)] bg-surface-accent p-4 shadow-none sm:rounded-3xl"
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-xl bg-surface text-primary shadow-none"
          >
            <ShieldCheck className="size-[18px]" />
          </span>
          <h2
            id="approval-heading"
            className="text-base leading-snug font-semibold sm:text-lg"
          >
            Waiting for your approval
          </h2>
        </div>
        <div className="mt-2">
          <p className="text-sm leading-[1.5] text-muted-foreground">
            No posts waiting right now. Every draft stays here until you
            review and approve it.
          </p>
          <Link
            href="/app/create"
            className="mt-3 inline-flex items-center gap-2 rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-3.5 py-2 text-sm font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            Start a draft
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </div>
      </section>

      {/* Performance overview + upcoming schedule */}
      <div className="mt-2.5 grid gap-2.5 sm:mt-3 sm:gap-3 lg:grid-cols-2">
        <section
          data-app-card
          aria-labelledby="performance-heading"
          className={cardClassName}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
            >
              <ChartLine className="size-5" />
            </span>
            <h2
              id="performance-heading"
              className="text-base leading-snug font-semibold sm:text-lg"
            >
              Performance overview
            </h2>
          </div>
          <p className="mt-2 text-sm leading-[1.5] text-muted-foreground">
            No platform analytics are connected yet. Figures will appear
            here with their platform and last updated context once an
            account is connected. Unavailable data will never be shown as
            zero.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <Clock aria-hidden="true" className="size-3.5 shrink-0" />
            Last updated: Not available yet
          </p>
        </section>

        <section
          data-app-card
          aria-labelledby="upcoming-heading"
          className={cardClassName}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
            >
              <CalendarDays className="size-5" />
            </span>
            <h2
              id="upcoming-heading"
              className="text-base leading-snug font-semibold sm:text-lg"
            >
              Upcoming schedule
            </h2>
          </div>
          <p className="mt-2 text-sm leading-[1.5] text-muted-foreground">
            Nothing is scheduled yet. Approved posts you schedule will
            appear here and in your Calendar.
          </p>
          <Link
            href="/app/calendar"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
          >
            Open Calendar
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </section>
      </div>

      {/* AI recommendations */}
      <section
        data-app-card
        aria-labelledby="recommendations-heading"
        className={`${rowClassName} mt-2.5 shadow-none sm:mt-3`}
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
          >
            <Sparkles className="size-5" />
          </span>
          <h2
            id="recommendations-heading"
            className="text-base leading-snug font-semibold"
          >
            AI recommendations
          </h2>
        </div>
        <p className="mt-2 text-sm leading-[1.5] text-muted-foreground">
          No recommendations yet. Future suggestions will be based on
          available evidence and will not claim certainty.
        </p>
      </section>

      {/* Writing workspace quick access */}
      <section aria-labelledby="writing-heading" className="mt-4">
        <h2 id="writing-heading" className="text-lg font-semibold">
          Writing workspace
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Choose a platform first in Create, then pick how you want to
          write. Your original drafts always stay intact.
        </p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
          {createModes.map((mode) => (
            <section
              key={mode.title}
              data-app-card
              className={cardClassName}
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
                >
                  <mode.Icon className="size-5" />
                </span>
                <h3 className="text-base leading-snug font-semibold">
                  {mode.title}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-[1.5] text-muted-foreground">
                {mode.body}
              </p>
              <Link
                href="/app/create"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
              >
                Start in Create
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            </section>
          ))}
        </div>

        <section
          data-app-card
          aria-labelledby="persona-heading"
          className="app-grid-texture mt-2.5 rounded-2xl border border-[rgba(15,10,40,0.08)] bg-surface-accent-soft p-4 shadow-none sm:mt-3 sm:rounded-3xl"
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface text-primary shadow-none"
            >
              <MessageSquareText className="size-5" />
            </span>
            <h3
              id="persona-heading"
              className="text-base leading-snug font-semibold sm:text-lg"
            >
              AI Persona
            </h3>
          </div>
          <div className="mt-2">
            <p className="text-sm leading-[1.5] text-muted-foreground">
              Your Persona remembers how you like to write. You can
              inspect, edit or reset what PostKore remembers at any time,
              and resetting it never deletes your posts, drafts or media.
            </p>
            <Link
              href="/app/profile"
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-3.5 py-2 text-sm font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
            >
              View Persona
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          </div>
        </section>
      </section>

      {/* Recent drafts and activity */}
      <div className="mt-4 grid gap-2.5 sm:gap-3 lg:grid-cols-2">
        <section
          data-app-card
          aria-labelledby="drafts-heading"
          className={cardClassName}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
            >
              <FilePen className="size-5" />
            </span>
            <h2
              id="drafts-heading"
              className="text-base leading-snug font-semibold sm:text-lg"
            >
              Recent drafts
            </h2>
          </div>
          <p className="mt-2 text-sm leading-[1.5] text-muted-foreground">
            No drafts yet. Drafts you save from Create will appear here for
            review.
          </p>
          <Link
            href="/app/library"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
          >
            Open Library
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </section>

        <section
          data-app-card
          aria-labelledby="activity-heading"
          className={cardClassName}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
            >
              <Clock className="size-5" />
            </span>
            <h2
              id="activity-heading"
              className="text-base leading-snug font-semibold sm:text-lg"
            >
              Recent activity
            </h2>
          </div>
          <p className="mt-2 text-sm leading-[1.5] text-muted-foreground">
            No recent activity yet. Approvals, schedules and publishing
            steps will be listed here.
          </p>
        </section>
      </div>

      {/* Connected platforms and sources */}
      <section
        data-app-card
        id="platforms"
        aria-labelledby="platforms-heading"
        className={`${cardClassName} mt-2.5 scroll-mt-24 sm:mt-3`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="platforms-heading" className="text-base font-semibold">
              Connected platforms and sources
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              No accounts are connected yet. Connect a platform from
              Profile when integrations are ready.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-full border border-[rgba(15,10,40,0.12)] bg-background px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-muted-foreground">
            Not connected
          </span>
        </div>

        <h3 className="mt-5 text-sm font-semibold text-muted-foreground">
          Publishing destinations
        </h3>
        <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          {publishingPlatforms.map((platform) => (
            <li
              key={platform.name}
              className={`${rowClassName} flex items-center gap-2.5 shadow-none`}
            >
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface-muted"
              >
                <platform.Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {platform.name}
                </span>
                <span className="block text-xs leading-relaxed text-muted-foreground">
                  {platform.note}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-muted-foreground">
                Not connected
              </span>
            </li>
          ))}
        </ul>

        <h3 className="mt-5 text-sm font-semibold text-muted-foreground">
          Content sources
        </h3>
        <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {sourcePlatforms.map((platform) => (
            <li
              key={platform.name}
              className={`${rowClassName} flex items-center gap-2.5 shadow-none`}
            >
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface-muted"
              >
                <platform.Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {platform.name}
                </span>
                <span className="block text-xs leading-relaxed text-muted-foreground">
                  {platform.note}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-muted-foreground">
                Not connected
              </span>
            </li>
          ))}
        </ul>

        <Link
          href="/app/profile"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
        >
          <Library aria-hidden="true" className="size-4 shrink-0" />
          Manage connections in Profile
          <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
        </Link>
      </section>
    </div>
  );
}
