"use client";

import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FilePenLine,
  Lightbulb,
  PenLine,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  XIcon,
} from "@/components/platform-icons";
import {
  addNotification,
  approveAllPlatformVersions,
  deletePost,
  isPlatformVersionApproved,
  localDateKey,
  PLATFORM_IDS,
  PLATFORM_LABELS,
  postNeedsReview,
  setPlatformVersionApproved,
  setPostStatus,
  wasPlatformVersionEditedSinceApproval,
  type PlatformId,
  type PostStatus,
  type WorkspacePost,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";

type TabId = "pending" | "drafts" | "approved" | "scheduled";

const TABS: Array<{ id: TabId; label: string; status: PostStatus }> = [
  { id: "pending", label: "Waiting", status: "pending_approval" },
  { id: "drafts", label: "Drafts", status: "draft" },
  { id: "approved", label: "Approved", status: "approved" },
  { id: "scheduled", label: "Scheduled", status: "scheduled" },
];

const PLATFORM_ICONS: Record<PlatformId, typeof XIcon> = {
  x: XIcon,
  instagram: InstagramIcon,
  linkedin: LinkedInIcon,
  facebook: FacebookIcon,
  threads: ThreadsIcon,
};

function platformDisplayName(id: PlatformId): string {
  return id === "instagram" ? "Instagram Pro" : PLATFORM_LABELS[id];
}

function formatScheduled(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function formatUpdated(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function titleOf(post: WorkspacePost): string {
  return post.title || "Untitled post";
}

const TAB_EMPTY: Record<
  TabId,
  { icon: typeof ShieldCheck; title: string; body: string }
> = {
  pending: {
    icon: ShieldCheck,
    title: "Nothing waiting right now",
    body: "Drafts with versions needing approval appear here.",
  },
  drafts: {
    icon: FilePenLine,
    title: "No drafts saved yet",
    body: "Start writing and your original text stays safe here.",
  },
  approved: {
    icon: CheckCircle2,
    title: "No approved versions yet",
    body: "Approve a platform version to get it ready to schedule.",
  },
  scheduled: {
    icon: CalendarClock,
    title: "Nothing scheduled yet",
    body: "Scheduled posts show up here and on your Calendar.",
  },
};

function PostReviewSheet({
  post,
  onClose,
}: {
  post: WorkspacePost;
  onClose: () => void;
}) {
  const [detailTab, setDetailTab] = useState<PlatformId | "original">("original");
  const [scheduleValue, setScheduleValue] = useState("");
  const [scheduleError, setScheduleError] = useState<string | undefined>(undefined);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const approvedChannels = post.channels.filter((id) =>
    isPlatformVersionApproved(post.platformVersions[id]),
  );

  function approveVersion(id: PlatformId) {
    setPlatformVersionApproved(post.id, id, true);
    addNotification({
      title: "Version approved",
      body: `${PLATFORM_LABELS[id]} version approved`,
      href: `/app/library?tab=pending&draft=${post.id}`,
    });
  }

  function approveAll() {
    approveAllPlatformVersions(post.id);
    setPostStatus(post.id, "approved");
    addNotification({
      title: "Post approved",
      body: post.title || "Your post was approved.",
      href: `/app/library?tab=approved&draft=${post.id}`,
    });
  }

  function schedule() {
    if (approvedChannels.length === 0) {
      setScheduleError("Approve at least one version first.");
      return;
    }
    const target = new Date(scheduleValue);
    if (!scheduleValue || Number.isNaN(target.getTime())) {
      setScheduleError("Pick a date and time to schedule this post.");
      return;
    }
    if (target.getTime() <= Date.now()) {
      setScheduleError("Choose a future date and time.");
      return;
    }
    const iso = target.toISOString();
    setPostStatus(post.id, "scheduled", iso);
    addNotification({
      title: "Scheduled in PostKore",
      body: `${post.title || "Your post"} · ${formatScheduled(iso)}`,
      href: `/app/calendar?date=${localDateKey(iso)}`,
    });
    setScheduleError(undefined);
  }

  const activeText =
    detailTab === "original"
      ? post.originalText
      : (post.platformVersions[detailTab]?.text ?? post.originalText);
  const activeVersion =
    detailTab === "original" ? undefined : post.platformVersions[detailTab];
  const activeApproved = isPlatformVersionApproved(activeVersion);
  const activeEdited = wasPlatformVersionEditedSinceApproval(activeVersion);
  const matchesOriginal =
    detailTab === "original" || activeText === post.originalText;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close review"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-black/25"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titleOf(post)}
        className="notification-pop relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-black/[0.08] bg-white p-4 shadow-none sm:max-w-2xl sm:rounded-3xl sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold tracking-tight">
              {titleOf(post)}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {post.channels.map((id) => PLATFORM_LABELS[id]).join(", ") ||
                "No channels"}
              {post.status === "scheduled" && post.scheduledFor
                ? ` · Scheduled in PostKore · ${formatScheduled(post.scheduledFor)}`
                : ""}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Compare original and channel versions"
          className="mt-3 flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={detailTab === "original"}
            onClick={() => setDetailTab("original")}
            className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
              detailTab === "original"
                ? "bg-primary text-primary-foreground shadow-none"
                : "border border-black/[0.12] bg-white shadow-none hover:border-primary/40"
            }`}
          >
            Original
          </button>
          {post.channels.map((id) => {
            const Icon = PLATFORM_ICONS[id];
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={detailTab === id}
                onClick={() => setDetailTab(id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors ${
                  detailTab === id
                    ? "bg-primary text-primary-foreground"
                    : "border border-black/[0.12] bg-white hover:border-primary/40"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                {platformDisplayName(id)}
              </button>
            );
          })}
        </div>

        <div className="mt-3">
          <p className="rounded-xl bg-surface-muted px-3 py-2.5 text-sm leading-[1.55] whitespace-pre-wrap">
            {activeText || "Nothing written yet."}
          </p>
          {detailTab !== "original" && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                  matchesOriginal
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {matchesOriginal ? "Matches original" : "Modified from original"}
              </span>
              {activeEdited && (
                <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-amber-800">
                  Edited since approval
                </span>
              )}
              {activeApproved ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-emerald-700">
                    <Check aria-hidden="true" className="size-3 shrink-0" />
                    Approved
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPlatformVersionApproved(post.id, detailTab, false)
                    }
                    className="cursor-pointer rounded-full border border-black/[0.12] bg-white px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                  >
                    Remove approval
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => approveVersion(detailTab)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
                >
                  <Check aria-hidden="true" className="size-3.5 shrink-0" />
                  Approve {platformDisplayName(detailTab)}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/[0.08] pt-4">
          <Link
            href={`/app/create?draft=${post.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            <PenLine aria-hidden="true" className="size-4 shrink-0" />
            Edit
          </Link>
          {postNeedsReview(post) && (
            <button
              type="button"
              onClick={approveAll}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              <Check aria-hidden="true" className="size-4 shrink-0" />
              Approve
            </button>
          )}
          {confirmingDelete ? (
            <>
              <span className="text-sm font-medium text-[#B42332]">
                Delete this post?
              </span>
              <button
                type="button"
                onClick={() => {
                  deletePost(post.id);
                  onClose();
                }}
                className="inline-flex h-9 cursor-pointer items-center rounded-full bg-[#B42332] px-3.5 text-sm font-semibold whitespace-nowrap text-white shadow-none"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="inline-flex h-9 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none"
              >
                Keep it
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap text-[#B42332] shadow-none transition-colors hover:border-[#B42332]/50"
              >
                <Trash2 aria-hidden="true" className="size-4 shrink-0" />
                Delete
              </button>
              {post.status !== "draft" && (
                <button
                  type="button"
                  onClick={() => setPostStatus(post.id, "draft", null)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                >
                  <Undo2 aria-hidden="true" className="size-4 shrink-0" />
                  Move back to drafts
                </button>
              )}
            </>
          )}
        </div>

        <div className="mt-4 rounded-xl border border-black/[0.08] bg-surface-muted px-3.5 py-3">
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <Clock aria-hidden="true" className="size-4 shrink-0 text-primary" />
            {post.status === "scheduled" ? "Reschedule" : "Schedule"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              type="datetime-local"
              value={scheduleValue}
              onChange={(event) => {
                setScheduleValue(event.target.value);
                setScheduleError(undefined);
              }}
              aria-label="Schedule date and time"
              aria-invalid={scheduleError ? true : undefined}
              aria-describedby={scheduleError ? "library-schedule-error" : undefined}
              className="h-10 rounded-xl border border-black/[0.10] bg-white px-3 text-base shadow-none outline-none focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
            />
            <button
              type="button"
              onClick={schedule}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
              Schedule
            </button>
            {post.status === "scheduled" && post.scheduledFor && (
              <Link
                href={`/app/calendar?date=${localDateKey(post.scheduledFor)}`}
                className="inline-flex items-center gap-1 text-sm font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
              >
                View in Calendar
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            )}
          </div>
          {scheduleError && (
            <p id="library-schedule-error" className="mt-1.5 text-sm text-[#B42332]">
              {scheduleError}
            </p>
          )}
          <p className="mt-1.5 text-xs text-muted-foreground">
            Scheduled in PostKore. Nothing is posted to live platforms yet.
          </p>
        </div>
      </div>
    </div>
  );
}

const WORKFLOW_ROWS = [
  {
    href: "/app/create?workflow=create_for_me",
    title: "Create for me",
    subline: "Turn an idea into a draft",
    Icon: Sparkles,
    tileClassName: "bg-surface-accent text-primary",
  },
  {
    href: "/app/create?workflow=help_me_write",
    title: "Help me write",
    subline: "Improve a draft without overwriting it",
    Icon: PenLine,
    tileClassName: "bg-teal-50 text-teal-700",
  },
  {
    href: "/app/create?workflow=work_with_ideas",
    title: "Work with my ideas",
    subline: "Organize rough thoughts or notes",
    Icon: Lightbulb,
    tileClassName: "bg-amber-50 text-amber-700",
  },
] as const;

export function LibraryWorkspace({
  initialTab,
  initialDraftId,
}: {
  initialTab: string;
  initialDraftId: string | null;
}) {
  const state = useWorkspaceState();
  const [tab, setTab] = useState<TabId>(
    TABS.some((entry) => entry.id === initialTab)
      ? (initialTab as TabId)
      : "pending",
  );
  const [selectedId, setSelectedId] = useState<string | null>(initialDraftId);
  const [query, setQuery] = useState("");
  const [channelFilter, setChannelFilter] = useState<PlatformId | "all">("all");

  const totalPosts = state.posts.length;

  function countFor(entry: (typeof TABS)[number]): number {
    return state.posts.filter((post) =>
      entry.id === "pending"
        ? postNeedsReview(post)
        : post.status === entry.status,
    ).length;
  }

  const activeTab = TABS.find((entry) => entry.id === tab) ?? TABS[0];

  const tabPosts = state.posts
    .filter((post) =>
      tab === "pending"
        ? postNeedsReview(post)
        : post.status === activeTab.status,
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const normalizedQuery = query.trim().toLowerCase();
  const visiblePosts = tabPosts.filter((post) => {
    if (channelFilter !== "all" && !post.channels.includes(channelFilter)) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = [
      post.title,
      post.originalText,
      post.sourceText ?? "",
      ...Object.values(post.platformVersions).map((version) => version?.text ?? ""),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const hasFilters = normalizedQuery !== "" || channelFilter !== "all";
  const selectedPost =
    state.posts.find((post) => post.id === selectedId) ?? null;
  const emptyState = TAB_EMPTY[tab];
  const EmptyIcon = emptyState.icon;
  const hasApproved = state.posts.some((post) => post.status === "approved");

  function clearFilters() {
    setQuery("");
    setChannelFilter("all");
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      {/* Header row */}
      <div className="pt-3 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Library</h1>
          <span className="shrink-0 rounded-full border border-black/[0.08] bg-white px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums shadow-none">
            {totalPosts} saved
          </span>
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Drafts, approvals, and saved originals.
        </p>
      </div>

      {/* Full-width 4-column tab bar */}
      <div
        role="tablist"
        aria-label="Library sections"
        className="grid grid-cols-4 gap-1 rounded-2xl border border-black/[0.08] bg-white p-1 shadow-none"
      >
        {TABS.map((entry) => {
          const isActive = tab === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-pressed={isActive}
              onClick={() => setTab(entry.id)}
              className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-center shadow-none transition-colors ${
                isActive
                  ? "border border-purple-200 bg-purple-50"
                  : "border border-transparent bg-transparent hover:bg-black/[0.04]"
              }`}
            >
              <span
                className={`text-[11.5px] leading-none font-semibold whitespace-nowrap ${
                  isActive ? "text-primary" : "text-foreground/80"
                }`}
              >
                {entry.label}
              </span>
              <span
                className={`text-[10.5px] leading-none tabular-nums ${
                  isActive ? "font-semibold text-primary" : "text-muted-foreground"
                }`}
              >
                {countFor(entry)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search and channel filter */}
      <div className="mt-2.5">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <label htmlFor="library-search" className="sr-only">
            Search posts or notes
          </label>
          <input
            id="library-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search posts or notes..."
            className="h-10 w-full rounded-xl border border-black/[0.08] bg-white pr-8 pl-9 text-sm shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 [&::-webkit-search-cancel-button]:hidden"
          />
          {query !== "" && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
            >
              <X aria-hidden="true" className="size-3.5 shrink-0" />
            </button>
          )}
        </div>

        <div
          className="mt-2 flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filter by channel"
        >
          <button
            type="button"
            aria-pressed={channelFilter === "all"}
            onClick={() => setChannelFilter("all")}
            className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-none transition-colors ${
              channelFilter === "all"
                ? "bg-primary text-primary-foreground"
                : "border border-black/[0.10] bg-white hover:border-primary/40"
            }`}
          >
            All
          </button>
          {PLATFORM_IDS.map((id) => {
            const Icon = PLATFORM_ICONS[id];
            const isActive = channelFilter === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setChannelFilter(isActive ? "all" : id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-none transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "border border-black/[0.10] bg-white hover:border-primary/40"
                }`}
              >
                <Icon className="size-3.5 shrink-0" />
                {platformDisplayName(id)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="mt-3">
        {hasFilters && visiblePosts.length === 0 ? (
          <section
            data-app-card
            className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none"
          >
            <h2 className="text-base font-semibold">No matches</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search or channel.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 py-2 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
            >
              Clear filters
            </button>
          </section>
        ) : visiblePosts.length === 0 ? (
          <>
            <section
              data-app-card
              className={`rounded-2xl border border-black/[0.08] p-4 shadow-none ${
                tab === "pending" ? "bg-surface-accent" : "bg-white"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-accent text-primary shadow-none"
                >
                  <EmptyIcon className="size-[18px]" />
                </span>
                <h2 className="text-base font-semibold tracking-tight">
                  {emptyState.title}
                </h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {emptyState.body}
              </p>
              <div
                aria-hidden="true"
                className="mt-3 flex items-center gap-2.5 rounded-xl border border-black/[0.08] bg-white px-3 py-2.5"
              >
                <span className="size-5 shrink-0 rounded-full bg-black/[0.06]" />
                <span className="min-w-0 flex-1 space-y-1.5">
                  <span className="block h-2 w-2/3 rounded-full bg-black/[0.06]" />
                  <span className="block h-2 w-2/5 rounded-full bg-black/[0.06]" />
                </span>
                <span className="size-5 shrink-0 rounded-full bg-black/[0.06]" />
              </div>
              {tab === "scheduled" && hasApproved ? (
                <Link
                  href="/app/calendar"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 py-2 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                >
                  Open Calendar
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              ) : (
                <Link
                  href="/app/create?workflow=create_for_me"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 py-2 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                >
                  Start a draft
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              )}
            </section>

            {totalPosts === 0 && (
              <section aria-labelledby="start-workflow-heading" className="mt-4">
                <h2
                  id="start-workflow-heading"
                  className="mb-2.5 text-base font-semibold tracking-tight"
                >
                  Start by workflow
                </h2>
                <div
                  data-app-card
                  className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-none"
                >
                  {WORKFLOW_ROWS.map((row, index) => (
                    <Link
                      key={row.title}
                      href={row.href}
                      className={`flex items-center gap-3 px-3.5 py-3 ${
                        index > 0 ? "border-t border-black/[0.08]" : ""
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`grid size-[34px] shrink-0 place-items-center rounded-xl ${row.tileClassName}`}
                      >
                        <row.Icon className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">
                          {row.title}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {row.subline}
                        </span>
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <ul className="space-y-2.5">
            {visiblePosts.map((post) => {
              const diverges = post.channels.some(
                (id) =>
                  (post.platformVersions[id]?.text ?? post.originalText) !==
                  post.originalText,
              );
              return (
                <li key={post.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(post.id)}
                    className="block w-full cursor-pointer rounded-2xl border border-black/[0.08] bg-white p-3.5 text-left shadow-none transition-colors hover:border-primary/40"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5">
                        {post.channels.map((id) => {
                          const Icon = PLATFORM_ICONS[id];
                          const version = post.platformVersions[id];
                          const approved = isPlatformVersionApproved(version);
                          const edited =
                            wasPlatformVersionEditedSinceApproval(version);
                          return (
                            <span
                              key={id}
                              title={`${platformDisplayName(id)}${approved ? " approved" : edited ? " edited since approval" : ""}`}
                              className="relative grid size-8 shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white shadow-none"
                            >
                              <Icon className="size-4" />
                              {approved ? (
                                <span className="absolute -right-0.5 -bottom-0.5 grid size-3.5 place-items-center rounded-full bg-emerald-500 text-white">
                                  <Check aria-hidden="true" className="size-2.5" />
                                </span>
                              ) : edited ? (
                                <span
                                  aria-hidden="true"
                                  className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border border-white bg-amber-500"
                                />
                              ) : null}
                            </span>
                          );
                        })}
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        {post.status === "scheduled" && post.scheduledFor ? (
                          <span className="rounded-full bg-surface-accent px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary">
                            Scheduled in PostKore · {formatScheduled(post.scheduledFor)}
                          </span>
                        ) : (
                          diverges && (
                            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground">
                              Original saved
                            </span>
                          )
                        )}
                      </span>
                    </span>
                    <span className="mt-2.5 block text-sm font-semibold">
                      {titleOf(post)}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-muted-foreground">
                      {post.originalText}
                    </span>
                    <span className="mt-2 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-muted-foreground">
                        Updated {formatUpdated(post.updatedAt)}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold whitespace-nowrap text-primary">
                        Review
                        <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {selectedPost && (
        <PostReviewSheet
          key={selectedPost.id}
          post={selectedPost}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
