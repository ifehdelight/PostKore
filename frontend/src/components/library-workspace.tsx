"use client";

import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  PenLine,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  addNotification,
  approveAllPlatformVersions,
  deletePost,
  isPlatformVersionApproved,
  localDateKey,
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

function formatScheduled(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function PostDetail({ post }: { post: WorkspacePost }) {
  const [detailTab, setDetailTab] = useState<PlatformId | "original">("original");
  const [scheduleValue, setScheduleValue] = useState("");
  const [scheduleError, setScheduleError] = useState<string | undefined>(undefined);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function approve() {
    approveAllPlatformVersions(post.id);
    setPostStatus(post.id, "approved");
    addNotification({
      title: "Post approved",
      body: post.title || "Your post was approved.",
      href: `/app/library?tab=approved&draft=${post.id}`,
    });
  }

  function moveBackToDrafts() {
    setPostStatus(post.id, "draft", null);
  }

  function schedule() {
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

  const versionBlocks = post.channels.map((id) => ({
    id,
    text: post.platformVersions[id]?.text ?? post.originalText,
  }));

  function approveVersion(id: PlatformId) {
    setPlatformVersionApproved(post.id, id, true);
    addNotification({
      title: "Version approved",
      body: `${PLATFORM_LABELS[id]} version approved`,
      href: `/app/library?tab=pending&draft=${post.id}`,
    });
  }

  return (
    <section
      data-app-card
      aria-label={post.title || "Post details"}
      className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none sm:rounded-3xl"
    >
      <h2 className="text-base font-semibold tracking-tight">
        {post.title || "Untitled post"}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        {post.channels.map((id) => PLATFORM_LABELS[id]).join(", ") || "No channels"}
        {post.scheduledFor && post.status === "scheduled"
          ? ` · Scheduled in PostKore for ${formatScheduled(post.scheduledFor)}`
          : ""}
      </p>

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
              ? "bg-primary text-primary-foreground"
              : "border border-black/[0.12] bg-white hover:border-primary/40"
          }`}
        >
          Original
        </button>
        {post.channels.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={detailTab === id}
            onClick={() => setDetailTab(id)}
            className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
              detailTab === id
                ? "bg-primary text-primary-foreground"
                : "border border-black/[0.12] bg-white hover:border-primary/40"
            }`}
          >
            {PLATFORM_LABELS[id]}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <div
          className={detailTab === "original" ? "block" : "hidden lg:block"}
        >
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Original text
          </h3>
          <p className="mt-1.5 rounded-xl bg-surface-muted px-3 py-2.5 text-sm leading-[1.55] whitespace-pre-wrap">
            {post.originalText || "No original text saved."}
          </p>
          {post.sourceText && (
            <p className="mt-2 text-xs leading-snug text-muted-foreground">
              Source note or link saved separately in this post.
            </p>
          )}
        </div>
        {versionBlocks.map((block) => (
          <div
            key={block.id}
            className={detailTab === block.id ? "block" : "hidden lg:block"}
          >
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {PLATFORM_LABELS[block.id]} version
            </h3>
            <p className="mt-1.5 rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 text-sm leading-[1.55] whitespace-pre-wrap">
              {block.text || "No version text yet."}
            </p>
          </div>
        ))}
      </div>

      {post.channels.length > 0 && (
        <div className="mt-4">
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Version approvals
          </h3>
          <ul className="mt-2 space-y-1.5">
            {post.channels.map((id) => {
              const version = post.platformVersions[id];
              const approved = isPlatformVersionApproved(version);
              const edited = wasPlatformVersionEditedSinceApproval(version);
              return (
                <li
                  key={id}
                  className="flex items-center gap-2 rounded-xl border border-black/[0.08] bg-white px-3 py-2 shadow-none"
                >
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {PLATFORM_LABELS[id]}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                      approved
                        ? "bg-emerald-50 text-emerald-700"
                        : edited
                          ? "bg-amber-50 text-amber-800"
                          : "bg-surface-muted text-muted-foreground"
                    }`}
                  >
                    {approved
                      ? `${PLATFORM_LABELS[id]} approved`
                      : edited
                        ? "Edited since approval"
                        : "Needs approval"}
                  </span>
                  {approved ? (
                    <button
                      type="button"
                      onClick={() => setPlatformVersionApproved(post.id, id, false)}
                      className="shrink-0 cursor-pointer rounded-full border border-black/[0.12] bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                    >
                      Remove approval
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => approveVersion(id)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
                    >
                      <Check aria-hidden="true" className="size-3.5 shrink-0" />
                      Approve version
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">
            Approval applies strictly to this exact version. Publishing
            never happens automatically.
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link
          href={`/app/create?draft=${post.id}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
        >
          <PenLine aria-hidden="true" className="size-4 shrink-0" />
          Edit
        </Link>
        {post.status === "pending_approval" && (
          <button
            type="button"
            onClick={approve}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
          >
            <Check aria-hidden="true" className="size-4 shrink-0" />
            Approve
          </button>
        )}
        {post.status !== "draft" && (
          <button
            type="button"
            onClick={moveBackToDrafts}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            <Undo2 aria-hidden="true" className="size-4 shrink-0" />
            Move back to drafts
          </button>
        )}
        {confirmingDelete ? (
          <>
            <span className="text-sm font-medium text-[#B42332]">
              Delete this post?
            </span>
            <button
              type="button"
              onClick={() => deletePost(post.id)}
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
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap text-[#B42332] shadow-none transition-colors hover:border-[#B42332]/50"
          >
            <Trash2 aria-hidden="true" className="size-4 shrink-0" />
            Delete
          </button>
        )}
      </div>

      {(post.status === "approved" || post.status === "scheduled") && (
        <div className="mt-4 rounded-xl border border-black/[0.08] bg-surface-muted px-3.5 py-3">
          <label htmlFor="schedule-picker" className="text-sm font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden="true" className="size-4 shrink-0 text-primary" />
              {post.status === "scheduled" ? "Reschedule" : "Schedule"}
            </span>
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              id="schedule-picker"
              type="datetime-local"
              value={scheduleValue}
              onChange={(event) => {
                setScheduleValue(event.target.value);
                setScheduleError(undefined);
              }}
              aria-invalid={scheduleError ? true : undefined}
              aria-describedby={scheduleError ? "schedule-error" : undefined}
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
            <p id="schedule-error" className="mt-1.5 text-sm text-[#B42332]">
              {scheduleError}
            </p>
          )}
          <p className="mt-1.5 text-xs text-muted-foreground">
            Scheduled in PostKore. Nothing is posted to live platforms yet.
          </p>
        </div>
      )}
    </section>
  );
}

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

  const activeTab = TABS.find((entry) => entry.id === tab) ?? TABS[0];
  const posts = state.posts
    .filter((post) =>
      tab === "pending"
        ? postNeedsReview(post)
        : post.status === activeTab.status,
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const selectedPost =
    state.posts.find((post) => post.id === selectedId) ?? null;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Library
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        Drafts, your approval queue, and everything scheduled in PostKore.
        Original text always stays saved separately.
      </p>

      <div
        role="tablist"
        aria-label="Library sections"
        className="mt-5 flex gap-1.5 overflow-x-auto pb-1"
      >
        {TABS.map((entry) => {
          const count = state.posts.filter((post) =>
            entry.id === "pending"
              ? postNeedsReview(post)
              : post.status === entry.status,
          ).length;
          const isActive = tab === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(entry.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-none"
                  : "border border-black/[0.12] bg-white text-foreground shadow-none hover:border-primary/40"
              }`}
            >
              {entry.label}
              <span
                className={`rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
                  isActive
                    ? "bg-white/20 text-primary-foreground"
                    : "bg-surface-muted text-muted-foreground"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
        <div>
          {posts.length === 0 ? (
            <section
              data-app-card
              className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none sm:rounded-3xl"
            >
              <h2 className="text-base font-semibold">
                {tab === "pending"
                  ? "Nothing waiting right now"
                  : tab === "drafts"
                    ? "No drafts yet"
                    : tab === "approved"
                      ? "Nothing approved yet"
                      : "Nothing scheduled yet"}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {tab === "pending"
                  ? "Posts you send for approval will wait here for your review."
                  : tab === "drafts"
                    ? "Drafts you save from Create will appear here."
                    : tab === "approved"
                      ? "Approved posts ready to schedule will appear here."
                      : "Approved posts you schedule will appear here and on your Calendar."}
              </p>
              <Link
                href="/app/create?workflow=create_for_me"
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
              >
                <Plus aria-hidden="true" className="size-4 shrink-0" />
                Start a draft
              </Link>
            </section>
          ) : (
            <ul className="space-y-2.5">
              {posts.map((post) => {
                const isSelected = post.id === selectedId;
                return (
                  <li key={post.id}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedId(post.id)}
                      className={`block w-full cursor-pointer rounded-2xl border bg-white p-4 text-left shadow-none transition-colors ${
                        isSelected
                          ? "border-primary/50"
                          : "border-black/[0.08] hover:border-primary/40"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">
                          {post.title || "Untitled post"}
                        </span>
                        <span className="shrink-0 rounded-full bg-surface-accent px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary">
                          {activeTab.label}
                        </span>
                      </span>
                      <span className="mt-1 line-clamp-2 block text-sm leading-snug text-muted-foreground">
                        {post.originalText}
                      </span>
                      <span className="mt-2 block text-xs text-muted-foreground">
                        {post.channels
                          .map((id) => PLATFORM_LABELS[id])
                          .join(", ") || "No channels"}
                        {post.status === "scheduled" && post.scheduledFor
                          ? ` · ${formatScheduled(post.scheduledFor)}`
                          : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {selectedPost && (
          <div className="lg:sticky lg:top-20">
            <PostDetail post={selectedPost} />
          </div>
        )}
      </div>
    </div>
  );
}
