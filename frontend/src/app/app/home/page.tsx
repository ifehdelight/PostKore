import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarDays,
  ChartLine,
  Clock,
  FilePen,
  Library,
  Lightbulb,
  MessageSquareText,
  PenLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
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

// No workspace data layer exists yet, so the glance row shows honest
// zero defaults rather than invented activity.
const waitingCount = 0;
const scheduledCount = 0;
const connectedCount = 0;

const glanceTileClassName =
  "block rounded-2xl border border-black/[0.08] bg-surface px-3 py-2.5 shadow-none transition-colors hover:border-primary/40 dark:border-white/10";

export default async function AppHomePage() {
  const user = await getCurrentUser();
  const heading = user?.username
    ? `Welcome back, @${user.username}`
    : "Welcome to PostKore";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Greeting + status glance */}
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        {heading}
      </h1>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground sm:text-base">
        Plan, review, and schedule your posts in one place.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <Link href="#approval-queue" className={glanceTileClassName}>
          <span className="block text-lg leading-tight font-bold tabular-nums">
            {waitingCount}
          </span>
          <span className="block text-xs font-medium text-muted-foreground">
            Waiting
          </span>
        </Link>
        <Link href="/app/calendar" className={glanceTileClassName}>
          <span className="block text-lg leading-tight font-bold tabular-nums">
            {scheduledCount}
          </span>
          <span className="block text-xs font-medium text-muted-foreground">
            Scheduled
          </span>
        </Link>
        <Link href="/app/profile" className={glanceTileClassName}>
          <span className="block text-lg leading-tight font-bold tabular-nums">
            {connectedCount}
          </span>
          <span className="block text-xs font-medium text-muted-foreground">
            Connected
          </span>
        </Link>
      </div>

      {/* Approval-first queue */}
      <section
        data-app-card
        id="approval-queue"
        aria-labelledby="approval-heading"
        className="app-grid-texture mt-4 scroll-mt-20 rounded-3xl border border-[rgba(15,10,40,0.08)] bg-surface-accent p-5 shadow-none dark:border-[rgba(255,255,255,0.10)] sm:p-6"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-primary shadow-none"
          >
            <ShieldCheck className="size-5" />
          </span>
          <h2
            id="approval-heading"
            className="text-base leading-snug font-semibold sm:text-lg"
          >
            Waiting for your approval
          </h2>
        </div>
        <div className="mt-3">
          <p className="text-sm leading-relaxed text-muted-foreground">
            No posts are waiting right now. Anything you create stays a
            draft until you review, edit, and approve it. PostKore never
            schedules or publishes without that approval.
          </p>
          <Link
            href="/app/create"
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-4 text-sm font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50 dark:border-[rgba(255,255,255,0.16)]"
          >
            Start a draft
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </div>
      </section>

      {/* Performance overview + upcoming schedule */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section
          data-app-card
          aria-labelledby="performance-heading"
          className={cardClassName}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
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
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            No platform analytics are connected yet. Figures will appear
            here with their platform and last updated context once an
            account is connected. Unavailable data will never be shown as
            zero.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <Clock aria-hidden="true" className="size-3.5 shrink-0" />
            Last updated: Not available yet
          </p>
        </section>

        <section
          data-app-card
          aria-labelledby="upcoming-heading"
          className={cardClassName}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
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
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Nothing is scheduled yet. Approved posts you schedule will
            appear here and in your Calendar.
          </p>
          <Link
            href="/app/calendar"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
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
        className={`${rowClassName} mt-4 shadow-none`}
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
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
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          No recommendations yet. Future suggestions will be based on
          available evidence and will not claim certainty.
        </p>
      </section>

      {/* Writing workspace quick access */}
      <section aria-labelledby="writing-heading" className="mt-8">
        <h2 id="writing-heading" className="text-lg font-semibold">
          Writing workspace
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Choose a platform first in Create, then pick how you want to
          write. Your original drafts always stay intact.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {createModes.map((mode) => (
            <section
              key={mode.title}
              data-app-card
              className={cardClassName}
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
                >
                  <mode.Icon className="size-5" />
                </span>
                <h3 className="text-base leading-snug font-semibold">
                  {mode.title}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {mode.body}
              </p>
              <Link
                href="/app/create"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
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
          className="app-grid-texture mt-4 rounded-3xl border border-[rgba(15,10,40,0.08)] bg-surface-accent-soft p-5 shadow-none dark:border-[rgba(255,255,255,0.10)] sm:p-6"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-primary shadow-none"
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
          <div className="mt-3">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Your Persona remembers how you like to write. You can
              inspect, edit or reset what PostKore remembers at any time,
              and resetting it never deletes your posts, drafts or media.
            </p>
            <Link
              href="/app/profile"
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-4 text-sm font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50 dark:border-[rgba(255,255,255,0.16)]"
            >
              View Persona
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          </div>
        </section>
      </section>

      {/* Recent drafts and activity */}
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section
          data-app-card
          aria-labelledby="drafts-heading"
          className={cardClassName}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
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
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            No drafts yet. Drafts you save from Create will appear here for
            review.
          </p>
          <Link
            href="/app/library"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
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
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-muted text-primary"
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
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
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
        className={`${cardClassName} mt-4 scroll-mt-24`}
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
          <span className="inline-flex shrink-0 items-center rounded-full border border-[rgba(15,10,40,0.12)] bg-background px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-muted-foreground dark:border-[rgba(255,255,255,0.16)]">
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
              className={`${rowClassName} flex items-center gap-3 shadow-none`}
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
              className={`${rowClassName} flex items-center gap-3 shadow-none`}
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
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
        >
          <Library aria-hidden="true" className="size-4 shrink-0" />
          Manage connections in Profile
          <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
        </Link>
      </section>
    </div>
  );
}
