"use client";

import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  PenLine,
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
  PLATFORM_LABELS,
  postNeedsReview,
  setPlatformVersionApproved,
  setPostStatus,
  wasPlatformVersionEditedSinceApproval,
  type PlatformId,
  type WorkspacePost,
} from "@/lib/workspace";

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

function titleOf(post: WorkspacePost): string {
  return post.title || "Untitled post";
}

export function PostReviewSheet({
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
