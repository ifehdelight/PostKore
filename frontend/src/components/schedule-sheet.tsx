"use client";

import { CalendarDays, Check, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  addNotification,
  PLATFORM_LABELS,
  savePost,
  type MediaAsset,
  type PlatformId,
  type PlatformVersion,
  type PostWorkflow,
  type PostStatus,
} from "@/lib/workspace";

const inputClassName =
  "w-full rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function partsOf(date: Date): { date: string; time: string } {
  return {
    date: `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`,
    time: `${pad2(date.getHours())}:${pad2(date.getMinutes())}`,
  };
}

function formatTargetDate(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function ScheduleSheet({
  channels,
  approvedChannels,
  initialDate,
  initialTime,
  onClose,
  onScheduled,
  persistInput,
}: {
  channels: PlatformId[];
  approvedChannels: PlatformId[];
  initialDate: string;
  initialTime: string;
  onClose: () => void;
  onScheduled: (dateKey: string, label: string) => void;
  persistInput: {
    id: string | null;
    title: string;
    originalText: string;
    sourceText?: string;
    workflow: PostWorkflow;
    audienceOrGoal: string;
    toneOrFormat: string;
    useWritingVoice: boolean;
    mediaAssets: MediaAsset[];
    platformVersions: Partial<Record<PlatformId, PlatformVersion>>;
    status: PostStatus;
  };
}) {
  const [scheduleDate, setScheduleDate] = useState(initialDate);
  const [scheduleTime, setScheduleTime] = useState(initialTime);
  const [scheduleError, setScheduleError] = useState<string | undefined>(undefined);
  const [done, setDone] = useState<{ dateKey: string; label: string } | null>(null);

  const approvedSet = new Set(approvedChannels);

  function confirmSchedule() {
    if (!scheduleDate || !scheduleTime) {
      setScheduleError("Pick a date and time to schedule.");
      return;
    }
    const target = new Date(`${scheduleDate}T${scheduleTime}:00`);
    if (Number.isNaN(target.getTime()) || target.getTime() <= Date.now()) {
      setScheduleError("Choose a future date and time.");
      return;
    }
    const iso = target.toISOString();
    const saved = savePost({
      ...persistInput,
      id: persistInput.id ?? undefined,
      channels,
      status: "scheduled",
      scheduledFor: iso,
    });
    addNotification({
      title: "Scheduled in PostKore",
      body: `${saved.title || "Your post"} · ${formatTargetDate(scheduleDate)}`,
      href: `/app/calendar?date=${scheduleDate}`,
    });
    const label = `${formatTargetDate(scheduleDate)} at ${scheduleTime}`;
    setDone({ dateKey: scheduleDate, label });
    onScheduled(scheduleDate, label);
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close scheduling"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-black/25"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Schedule post"
        className="notification-pop relative max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-black/[0.08] bg-white p-5 shadow-none sm:max-w-md sm:rounded-3xl"
      >
        {done ? (
          <div className="text-center">
            <span
              aria-hidden="true"
              className="mx-auto grid size-11 place-items-center rounded-full bg-surface-accent text-primary"
            >
              <Check className="size-5" />
            </span>
            <h2 className="mt-3 text-base font-semibold tracking-tight">
              Scheduled in PostKore
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{done.label}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link
                href={`/app/calendar?date=${done.dateKey}`}
                className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
              >
                View in Calendar
              </Link>
              <Link
                href="/app/library?tab=scheduled"
                className="inline-flex h-10 items-center rounded-full border border-black/[0.12] bg-white px-4 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
              >
                Library scheduled
              </Link>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 cursor-pointer text-sm font-medium text-muted-foreground underline-offset-4 hover:underline"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold tracking-tight">
                  Schedule in PostKore
                </h2>
                <p className="mt-1 text-xs leading-snug text-muted-foreground">
                  Saved to your PostKore schedule. Auto-publishing requires
                  connecting social accounts first.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div
              className="mt-3 flex flex-wrap gap-1.5"
              aria-label="Approved versions"
            >
              {channels.map((id) => {
                const approved = approvedSet.has(id);
                return (
                  <span
                    key={id}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                      approved
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-surface-muted text-muted-foreground"
                    }`}
                  >
                    {approved && (
                      <Check aria-hidden="true" className="size-3 shrink-0" />
                    )}
                    {id === "instagram"
                      ? "Instagram Pro"
                      : PLATFORM_LABELS[id]}
                    {approved ? " approved" : " needs approval"}
                  </span>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="schedule-date" className="text-sm font-medium">
                  Date
                </label>
                <input
                  id="schedule-date"
                  type="date"
                  value={scheduleDate}
                  onChange={(event) => {
                    setScheduleDate(event.target.value);
                    setScheduleError(undefined);
                  }}
                  aria-invalid={scheduleError ? true : undefined}
                  className={`${inputClassName} mt-1.5`}
                />
              </div>
              <div>
                <label htmlFor="schedule-time" className="text-sm font-medium">
                  Time
                </label>
                <input
                  id="schedule-time"
                  type="time"
                  value={scheduleTime}
                  onChange={(event) => {
                    setScheduleTime(event.target.value);
                    setScheduleError(undefined);
                  }}
                  aria-invalid={scheduleError ? true : undefined}
                  aria-describedby={
                    scheduleError ? "schedule-sheet-error" : undefined
                  }
                  className={`${inputClassName} mt-1.5`}
                />
              </div>
            </div>
            {scheduleError && (
              <p id="schedule-sheet-error" className="mt-2 text-sm text-[#B42332]">
                {scheduleError}
              </p>
            )}

            <button
              type="button"
              onClick={confirmSchedule}
              className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
              Confirm schedule
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function defaultScheduleParts(targetDateKey: string | null): {
  date: string;
  time: string;
} {
  const now = new Date();
  const base = partsOf(now);
  const dateValue = targetDateKey ?? base.date;
  const [y, m, d] = dateValue.split("-").map(Number);
  const candidate = new Date(y, m - 1, d, 9, 0, 0, 0);
  if (candidate.getTime() > now.getTime()) {
    return { date: dateValue, time: "09:00" };
  }
  const nextHour = new Date(now);
  nextHour.setMinutes(0, 0, 0);
  nextHour.setHours(nextHour.getHours() + 1);
  return partsOf(nextHour);
}
