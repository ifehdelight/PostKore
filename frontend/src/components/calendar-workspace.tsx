"use client";

import {
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PenLine,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  addNotification,
  localDateKey,
  PLATFORM_LABELS,
  setPostStatus,
  type WorkspacePost,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";

const WEEKDAY_HEADS = ["M", "T", "W", "T", "F", "S", "S"] as const;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function keyOf(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseKey(key: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const [year, month, day] = key.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function formatShort(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatFull(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

function toLocalInputValue(date: Date): string {
  return `${keyOf(date)}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function defaultScheduleValue(selectedKey: string): string {
  const selectedDate = parseKey(selectedKey) ?? new Date();
  const candidate = new Date(selectedDate);
  candidate.setHours(9, 0, 0, 0);
  const now = new Date();
  if (candidate.getTime() <= now.getTime()) {
    candidate.setTime(now.getTime());
    candidate.setMinutes(0, 0, 0);
    candidate.setHours(candidate.getHours() + 1);
  }
  return toLocalInputValue(candidate);
}

const actionPillClassName =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3 text-xs font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50";

function ScheduledPostRow({ post }: { post: WorkspacePost }) {
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [rescheduleValue, setRescheduleValue] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);

  function openReschedule() {
    setRescheduleValue(
      post.scheduledFor ? toLocalInputValue(new Date(post.scheduledFor)) : "",
    );
    setError(undefined);
    setIsRescheduling((open) => !open);
  }

  function reschedule() {
    const target = new Date(rescheduleValue);
    if (!rescheduleValue || Number.isNaN(target.getTime())) {
      setError("Pick a new date and time.");
      return;
    }
    if (target.getTime() <= Date.now()) {
      setError("Choose a future date and time.");
      return;
    }
    const iso = target.toISOString();
    setPostStatus(post.id, "scheduled", iso);
    addNotification({
      title: "Rescheduled in PostKore",
      body: `${post.title || "Your post"} · ${formatShort(target)} at ${formatTime(iso)}`,
      href: `/app/calendar?date=${localDateKey(iso)}`,
    });
    setError(undefined);
    setIsRescheduling(false);
  }

  return (
    <li
      data-app-card
      className="rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold whitespace-nowrap tabular-nums">
          {post.scheduledFor ? formatTime(post.scheduledFor) : ""}
        </span>
        <span className="rounded-full bg-surface-accent px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary">
          Scheduled in PostKore
        </span>
        {post.channels.map((id) => (
          <span
            key={id}
            className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground"
          >
            {PLATFORM_LABELS[id]}
          </span>
        ))}
      </div>

      <p className="mt-2 text-sm font-semibold">
        {post.title || "Untitled post"}
      </p>
      {post.title && (
        <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-muted-foreground">
          {post.originalText}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link href={`/app/create?draft=${post.id}`} className={actionPillClassName}>
          <PenLine aria-hidden="true" className="size-3.5 shrink-0" />
          Edit
        </Link>
        <button
          type="button"
          aria-expanded={isRescheduling}
          onClick={openReschedule}
          className={actionPillClassName}
        >
          Reschedule
        </button>
        <button
          type="button"
          onClick={() => setPostStatus(post.id, "approved", null)}
          className={actionPillClassName}
        >
          Unschedule
        </button>
        <Link
          href={`/app/library?tab=scheduled&draft=${post.id}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
        >
          Review
          <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
        </Link>
      </div>

      {isRescheduling && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="datetime-local"
            value={rescheduleValue}
            onChange={(event) => {
              setRescheduleValue(event.target.value);
              setError(undefined);
            }}
            aria-label="New date and time"
            aria-invalid={error ? true : undefined}
            className="h-10 rounded-xl border border-black/[0.10] bg-white px-3 text-base shadow-none outline-none focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
          />
          <button
            type="button"
            onClick={reschedule}
            className="inline-flex h-9 cursor-pointer items-center rounded-full bg-primary px-3.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
          >
            Save new time
          </button>
          {error && <p className="text-sm text-[#B42332]">{error}</p>}
        </div>
      )}
    </li>
  );
}

function ReadyToScheduleRow({
  post,
  selectedKey,
  isExpanded,
  onToggle,
}: {
  post: WorkspacePost;
  selectedKey: string;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);

  function open() {
    if (!isExpanded) {
      setValue(defaultScheduleValue(selectedKey));
      setError(undefined);
    }
    onToggle();
  }

  function confirm() {
    const target = new Date(value);
    if (!value || Number.isNaN(target.getTime())) {
      setError("Pick a date and time.");
      return;
    }
    if (target.getTime() <= Date.now()) {
      setError("Choose a future date and time.");
      return;
    }
    const iso = target.toISOString();
    setPostStatus(post.id, "scheduled", iso);
    addNotification({
      title: "Scheduled in PostKore",
      body: `${post.title || "Your post"} · ${formatShort(target)} at ${formatTime(iso)}`,
      href: `/app/calendar?date=${localDateKey(iso)}`,
    });
    onToggle();
  }

  return (
    <li
      data-app-card
      className="rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none"
    >
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">
            {post.title || "Untitled post"}
          </span>
          <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">
            {post.originalText}
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            {post.channels.map((id) => PLATFORM_LABELS[id]).join(", ") ||
              "No channels"}
          </span>
        </span>
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={open}
          className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full bg-primary px-3.5 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
        >
          Schedule
        </button>
      </div>
      {isExpanded && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-black/[0.08] pt-3">
          <input
            type="datetime-local"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setError(undefined);
            }}
            aria-label={`Schedule ${post.title || "this post"}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `schedule-error-${post.id}` : undefined}
            className="h-10 rounded-xl border border-black/[0.10] bg-white px-3 text-base shadow-none outline-none focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
          />
          <button
            type="button"
            onClick={confirm}
            className="inline-flex h-9 cursor-pointer items-center rounded-full bg-primary px-3.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
          >
            Confirm schedule
          </button>
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex h-9 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            Cancel
          </button>
          {error && (
            <p id={`schedule-error-${post.id}`} className="w-full text-sm text-[#B42332]">
              {error}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

export function CalendarWorkspace({ initialDate }: { initialDate: string | null }) {
  const state = useWorkspaceState();
  const [view, setView] = useState<"month" | "week">("month");
  const [selectedKey, setSelectedKey] = useState<string | null>(() =>
    initialDate && parseKey(initialDate) ? initialDate : null,
  );
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [expandedScheduleId, setExpandedScheduleId] = useState<string | null>(null);

  // Today is computed client-side after mount; before that a neutral
  // fallback month renders so server and client HTML match on hydration.
  useEffect(() => {
    const now = new Date();
    const key = keyOf(now);
    setTodayKey(key);
    setSelectedKey((current) => current ?? key);
  }, []);

  const displayDate = useMemo(() => {
    if (selectedKey) {
      const parsed = parseKey(selectedKey);
      if (parsed) return parsed;
    }
    return new Date(2026, 11, 1);
  }, [selectedKey]);

  const effectiveSelectedKey = selectedKey ?? todayKey ?? keyOf(displayDate);

  const scheduledByKey = useMemo(() => {
    const map = new Map<string, WorkspacePost[]>();
    for (const post of state.posts) {
      if (post.status !== "scheduled" || !post.scheduledFor) continue;
      const key = localDateKey(post.scheduledFor);
      const list = map.get(key) ?? [];
      list.push(post);
      map.set(key, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) =>
        (a.scheduledFor ?? "").localeCompare(b.scheduledFor ?? ""),
      );
    }
    return map;
  }, [state.posts]);

  const approvedUnscheduled = state.posts.filter(
    (post) => post.status === "approved",
  );
  const selectedPosts = scheduledByKey.get(effectiveSelectedKey) ?? [];
  const isSelectedToday = todayKey !== null && effectiveSelectedKey === todayKey;

  const monthCells = useMemo(() => {
    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const total = Math.ceil((offset + daysInMonth) / 7) * 7;
    return Array.from({ length: total }, (_, index) => {
      const date = new Date(year, month, 1 - offset + index);
      return {
        date,
        inMonth: date.getMonth() === month,
        key: keyOf(date),
      };
    });
  }, [displayDate]);

  const weekCells = useMemo(() => {
    const monday = new Date(displayDate);
    monday.setDate(displayDate.getDate() - ((displayDate.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return { date, inMonth: true, key: keyOf(date) };
    });
  }, [displayDate]);

  const visibleCells = view === "month" ? monthCells : weekCells;
  const navTitle =
    view === "month"
      ? new Intl.DateTimeFormat("en-US", {
          month: "long",
          year: "numeric",
        }).format(displayDate)
      : `${formatShort(weekCells[0].date)} to ${formatShort(weekCells[6].date)}`;

  function shift(amount: number) {
    const next = new Date(displayDate);
    if (view === "month") {
      next.setMonth(displayDate.getMonth() + amount, 1);
    } else {
      next.setDate(displayDate.getDate() + amount * 7);
    }
    setSelectedKey(keyOf(next));
  }

  function goToday() {
    const now = new Date();
    setSelectedKey(keyOf(now));
    setTodayKey(keyOf(now));
  }

  function dayClasses(key: string, inMonth: boolean) {
    const isSelected = key === effectiveSelectedKey;
    const isToday = todayKey !== null && key === todayKey;
    return `flex flex-col items-center justify-center gap-1 rounded-xl shadow-none transition-colors ${
      view === "week" ? "py-2" : "py-1.5"
    } ${
      isSelected
        ? "bg-primary text-primary-foreground"
        : isToday
          ? "bg-surface-accent text-foreground ring-1 ring-primary/60 ring-inset"
          : "text-foreground hover:bg-black/[0.04]"
    } ${inMonth ? "" : "opacity-45"}`;
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      {/* Sticky page header */}
      <div className="sticky top-[52px] z-30 -mx-3 flex h-[52px] items-center justify-between gap-2 border-b border-black/[0.08] bg-background/85 px-3 backdrop-blur-xl sm:-mx-4 sm:px-4 lg:top-0">
        <h1 className="text-lg font-bold tracking-tight">Calendar</h1>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={goToday}
            className="h-8 cursor-pointer rounded-full border border-black/10 bg-white px-3 text-xs font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            Today
          </button>
          <div
            role="group"
            aria-label="Calendar view"
            className="flex items-center gap-0.5 rounded-full border border-black/[0.08] bg-white p-0.5 text-xs font-medium shadow-none"
          >
            {(["week", "month"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => setView(option)}
                className={`cursor-pointer rounded-full px-2.5 py-1 whitespace-nowrap capitalize transition-colors ${
                  view === option
                    ? "bg-surface-accent font-semibold text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid card */}
      <div
        data-app-card
        className="mt-3 rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none sm:rounded-3xl"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight">{navTitle}</h2>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-label={view === "month" ? "Previous month" : "Previous week"}
              onClick={() => shift(-1)}
              className="grid size-8 cursor-pointer place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              aria-label={view === "month" ? "Next month" : "Next week"}
              onClick={() => shift(1)}
              className="grid size-8 cursor-pointer place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>

        <div className="mb-1 grid grid-cols-7 text-center" aria-hidden="true">
          {WEEKDAY_HEADS.map((head, index) => (
            <span
              key={`${head}-${index}`}
              className="text-[11px] font-medium text-muted-foreground"
            >
              {head}
            </span>
          ))}
        </div>

        <div className={`grid grid-cols-7 ${view === "week" ? "gap-1" : "gap-y-1"}`}>
          {visibleCells.map((cell) => {
            const isSelected = cell.key === effectiveSelectedKey;
            const isToday = todayKey !== null && cell.key === todayKey;
            const hasPosts = scheduledByKey.has(cell.key);
            return (
              <button
                key={cell.key}
                type="button"
                aria-label={formatFull(cell.date)}
                aria-pressed={isSelected}
                onClick={() => setSelectedKey(cell.key)}
                className={dayClasses(cell.key, cell.inMonth)}
              >
                {view === "week" && (
                  <span
                    className={`text-[11px] leading-none ${
                      isSelected
                        ? "text-white/80"
                        : isToday
                          ? "text-primary"
                          : "text-muted-foreground"
                    }`}
                  >
                    {WEEKDAY_HEADS[cell.date.getDay() === 0 ? 6 : cell.date.getDay() - 1]}
                  </span>
                )}
                <span className="text-sm leading-none font-semibold tabular-nums">
                  {cell.date.getDate()}
                </span>
                <span
                  aria-hidden="true"
                  className={`size-1 rounded-full ${
                    hasPosts
                      ? isSelected
                        ? "bg-white"
                        : "bg-primary"
                      : "bg-transparent"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected date agenda */}
      <section aria-labelledby="selected-day-heading" className="mt-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2
            id="selected-day-heading"
            className="flex items-center gap-2 text-base font-semibold tracking-tight"
          >
            {formatShort(displayDate)}
            {isSelectedToday && (
              <span className="rounded-full bg-surface-accent px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary">
                Today
              </span>
            )}
          </h2>
          <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-muted-foreground">
            {selectedPosts.length} scheduled
          </span>
        </div>

        {selectedPosts.length === 0 ? (
          <div
            data-app-card
            className="flex flex-col items-start gap-2.5 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none"
          >
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-xl bg-surface-accent text-primary"
              >
                <CalendarPlus className="size-4" />
              </span>
              <h3 className="text-sm font-semibold">
                Nothing scheduled for this day
              </h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Pick an approved draft below or start a new one.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/app/create?date=${effectiveSelectedKey}`}
                className={actionPillClassName}
              >
                <Plus aria-hidden="true" className="size-3.5 shrink-0" />
                Create draft
              </Link>
              {approvedUnscheduled.length > 0 && (
                <Link
                  href="#ready-to-schedule"
                  className="inline-flex h-8 items-center rounded-full bg-surface-accent px-3 text-xs font-semibold whitespace-nowrap text-primary shadow-none transition-colors hover:bg-primary/15"
                >
                  Schedule approved
                </Link>
              )}
            </div>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {selectedPosts.map((post) => (
              <ScheduledPostRow key={post.id} post={post} />
            ))}
          </ul>
        )}
      </section>

      {/* Ready to schedule tray */}
      <section
        aria-labelledby="ready-heading"
        className="mt-4 scroll-mt-32"
        id="ready-to-schedule"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2
            id="ready-heading"
            className="flex items-center gap-2 text-base font-semibold tracking-tight"
          >
            Ready to schedule
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-muted-foreground tabular-nums">
              {approvedUnscheduled.length}
            </span>
          </h2>
          <Link
            href="/app/library?tab=approved"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold whitespace-nowrap text-primary"
          >
            Library
            <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
          </Link>
        </div>

        {approvedUnscheduled.length > 0 ? (
          <ul className="space-y-2">
            {approvedUnscheduled.map((post) => (
              <ReadyToScheduleRow
                key={post.id}
                post={post}
                selectedKey={effectiveSelectedKey}
                isExpanded={expandedScheduleId === post.id}
                onToggle={() =>
                  setExpandedScheduleId((current) =>
                    current === post.id ? null : post.id,
                  )
                }
              />
            ))}
          </ul>
        ) : (
          <Link
            href="/app/library?tab=pending"
            data-app-card
            className="flex items-center gap-2.5 rounded-2xl border border-black/[0.08] bg-white px-3.5 py-3 shadow-none"
          >
            <CheckCircle2
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
              No approved drafts waiting
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold whitespace-nowrap text-primary">
              Review queue
              <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
            </span>
          </Link>
        )}
      </section>
    </div>
  );
}
