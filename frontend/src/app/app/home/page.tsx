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
  Plus,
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

export default async function AppHomePage() {
  const user = await getCurrentUser();
  const isPreview = !user;
  const heading = user?.username
    ? `Welcome back, @${user.username}`
    : "Welcome to PostKore";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Greeting / header row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {heading}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {isPreview
              ? "You are previewing the workspace. Nothing is connected yet, and sample states are labelled."
              : "Nothing publishes without your approval. Start with a draft when you are ready."}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {isPreview && (
            <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-primary">
              Preview mode
            </span>
          )}
          <Link
            href="/app/create"
            className="group inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <Plus
              aria-hidden="true"
              className="size-4 shrink-0 transition-transform duration-200 group-hover:rotate-90"
            />
            New draft
          </Link>
        </div>
      </div>

      {/* Approval-first queue */}
      <section
        data-app-card
        aria-labelledby="approval-heading"
        className="app-grid-texture mt-6 rounded-3xl border border-[rgba(15,10,40,0.08)] bg-surface-accent p-5 shadow-none dark:border-[rgba(255,255,255,0.10)] sm:p-6"
      >
        <div className="flex flex-wrap items-start gap-4">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface text-primary shadow-none"
          >
            <ShieldCheck className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="approval-heading"
              className="text-base font-semibold sm:text-lg"
            >
              Waiting for your approval
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              No posts are waiting right now. Anything you create stays a
              draft until you review, edit and approve it. PostKore never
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
        </div>
      </section>

      {/* Performance overview + upcoming schedule */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section
          data-app-card
          aria-labelledby="performance-heading"
          className={cardClassName}
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface-muted text-primary"
            >
              <ChartLine className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 id="performance-heading" className="text-base font-semibold">
                Performance overview
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                No platform analytics are connected yet. Figures will appear
                here with their platform and last updated context once an
                account is connected. Unavailable data will never be shown
                as zero.
              </p>
            </div>
          </div>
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
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface-muted text-primary"
            >
              <CalendarDays className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 id="upcoming-heading" className="text-base font-semibold">
                Upcoming schedule
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Nothing is scheduled yet. Approved posts you schedule will
                appear here and in your Calendar.
              </p>
            </div>
          </div>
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
        className={`${rowClassName} mt-4 flex flex-wrap items-center gap-3 shadow-none`}
      >
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface-muted text-primary"
        >
          <Sparkles className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="recommendations-heading" className="text-sm font-semibold">
            AI recommendations
          </h2>
          <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
            No recommendations yet. Future suggestions will be based on
            available evidence and will not claim certainty.
          </p>
        </div>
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
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-2xl bg-surface-muted text-primary"
              >
                <mode.Icon className="size-5" />
              </span>
              <h3 className="mt-3.5 text-base font-semibold">{mode.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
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
          <div className="flex flex-wrap items-center gap-4">
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface text-primary shadow-none"
            >
              <MessageSquareText className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 id="persona-heading" className="text-base font-semibold">
                AI Persona
              </h3>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Your Persona remembers how you like to write. You can
                inspect, edit or reset what PostKore remembers at any time,
                and resetting it never deletes your posts, drafts or media.
              </p>
            </div>
            <Link
              href="/app/profile"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-4 text-sm font-semibold whitespace-nowrap transition-colors hover:border-primary/50 dark:border-[rgba(255,255,255,0.16)]"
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
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface-muted text-primary"
            >
              <FilePen className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 id="drafts-heading" className="text-base font-semibold">
                Recent drafts
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                No drafts yet. Drafts you save from Create will appear here
                for review.
              </p>
            </div>
          </div>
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
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface-muted text-primary"
            >
              <Clock className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 id="activity-heading" className="text-base font-semibold">
                Recent activity
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                No recent activity yet. Approvals, schedules and publishing
                steps will be listed here.
              </p>
            </div>
          </div>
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
              {isPreview
                ? "Preview sample. No accounts are connected in preview mode."
                : "No accounts are connected yet. Connect a platform from Profile when integrations are ready."}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-full border border-[rgba(15,10,40,0.12)] bg-background px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-muted-foreground dark:border-[rgba(255,255,255,0.16)]">
            {isPreview ? "Sample: not connected" : "Not connected"}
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
