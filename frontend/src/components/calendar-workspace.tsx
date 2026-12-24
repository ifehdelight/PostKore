"use client";

import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  PenLine,
  Plus,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  addNotification,
  localDateKey,
  PLATFORM_LABELS,
  setPostStatus,
  type WorkspacePost,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";

const WEEKDAY_HEADS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function parseDateKey(key: string | null): Date {
  if (key && /^\d{4}-\d{2}-\d{2}$/.test(key)) {
    const [year, month, day] = key.split("-").map(Number);
    const parsed = new Date(year, month - 1, day);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function dateKeyOf(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function formatFullDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

function ScheduledPostRow({ post }: { post: WorkspacePost }) {
  const [rescheduleValue, setRescheduleValue] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [isRescheduling, setIsRescheduling] = useState(false);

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
      body: `${post.title || "Your post"} · ${formatFullDate(target)}`,
      href: `/app/calendar?date=${localDateKey(iso)}`,
    });
    setError(undefined);
    setIsRescheduling(false);
    setRescheduleValue("");
  }

  return (
    <li
      data-app-card
      className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-primary">
          {post.scheduledFor ? formatTime(post.scheduledFor) : ""}
        </span>
        <span className="rounded-full bg-surface-accent px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary">
          Scheduled in PostKore
        </span>
      </div>
      <p className="mt-1.5 text-sm font-semibold">
        {post.title || "Untitled post"}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {post.channels.map((id) => (
          <span
            key={id}
            className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground"
          >
            {PLATFORM_LABELS[id]}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link
          href={`/app/library?tab=scheduled&draft=${post.id}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
        >
          Open
          <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
        </Link>
        <Link
          href={`/app/create?draft=${post.id}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
        >
          <PenLine aria-hidden="true" className="size-4 shrink-0" />
          Edit
        </Link>
        <button
          type="button"
          onClick={() => setPostStatus(post.id, "approved", null)}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
        >
          <Undo2 aria-hidden="true" className="size-4 shrink-0" />
          Unschedule
        </button>
        <button
          type="button"
          aria-expanded={isRescheduling}
          onClick={() => setIsRescheduling((open) => !open)}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
        >
          <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
          Reschedule
        </button>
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
            className="inline-flex h-10 cursor-pointer items-center rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
          >
            Save new time
          </button>
          {error && <p className="text-sm text-[#B42332]">{error}</p>}
        </div>
      )}
    </li>
  );
}

function ApproveScheduleRow({ post }: { post: WorkspacePost }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);

  function schedule() {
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
      body: `${post.title || "Your post"} · ${formatFullDate(target)}`,
      href: `/app/calendar?date=${localDateKey(iso)}`,
    });
    setError(undefined);
  }

  return (
    <li className="flex flex-wrap items-center gap-2 rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 shadow-none">
      <span className="min-w-0 flex-1 text-sm font-medium">
        <span className="block truncate">
          {post.title || "Untitled post"}
        </span>
        <span className="block text-xs text-muted-foreground">
          {post.channels.map((id) => PLATFORM_LABELS[id]).join(", ")}
        </span>
      </span>
      <input
        type="datetime-local"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setError(undefined);
        }}
        aria-label={`Schedule ${post.title || "this post"}`}
        aria-invalid={error ? true : undefined}
        className="h-9 rounded-xl border border-black/[0.10] bg-white px-2.5 text-sm shadow-none outline-none focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25"
      />
      <button
        type="button"
        onClick={schedule}
        className="inline-flex h-9 cursor-pointer items-center rounded-full bg-primary px-3.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
      >
        Schedule
      </button>
      {error && (
        <span className="w-full text-sm text-[#B42332]">{error}</span>
      )}
    </li>
  );
}

export function CalendarWorkspace({ initialDate }: { initialDate: string | null }) {
  const state = useWorkspaceState();
  const [selected, setSelected] = useState<Date>(() => parseDateKey(initialDate));
  const [view, setView] = useState<"month" | "week">("month");

  const selectedKey = dateKeyOf(selected);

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
      list.sort((a, b) => (a.scheduledFor ?? "").localeCompare(b.scheduledFor ?? ""));
    }
    return map;
  }, [state.posts]);

  const approvedUnscheduled = state.posts.filter(
    (post) => post.status === "approved",
  );

  const today = new Date();
  const todayKey = dateKeyOf(today);

  function shiftMonth(amount: number) {
    setSelected((current) => {
      const next = new Date(current.getFullYear(), current.getMonth() + amount, 1);
      return next;
    });
  }

  function shiftWeek(amount: number) {
    setSelected((current) => {
      const next = new Date(current);
      next.setDate(current.getDate() + amount * 7);
      return next;
    });
  }

  const monthCells = useMemo(() => {
    const year = selected.getFullYear();
    const month = selected.getMonth();
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(year, month, day));
    return cells;
  }, [selected]);

  const weekCells = useMemo(() => {
    const monday = new Date(selected);
    monday.setDate(selected.getDate() - ((selected.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return date;
    });
  }, [selected]);

  const visibleCells = view === "month" ? monthCells : weekCells;
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(selected);

  const selectedPosts = scheduledByKey.get(selectedKey) ?? [];

  function dayButtonClass(date: Date, key: string) {
    const isToday = key === todayKey;
    const isSelected = key === selectedKey;
    return `flex flex-col items-center justify-center gap-1 rounded-xl shadow-none transition-colors ${
      view === "week" ? "py-3" : "aspect-square py-1.5"
    } ${
      isToday
        ? "bg-primary text-primary-foreground"
        : isSelected
          ? "border border-primary/50 bg-surface-accent text-foreground"
          : "text-foreground hover:bg-black/[0.04]"
    }`;
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Calendar
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        Everything scheduled in PostKore, day by day. Nothing posts to live
        platforms from here yet.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous"
            onClick={() => (view === "month" ? shiftMonth(-1) : shiftWeek(-1))}
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <h2 className="min-w-36 text-center text-base font-semibold tracking-tight">
            {view === "month"
              ? monthLabel
              : `${formatFullDate(weekCells[0])} to ${formatFullDate(weekCells[6])}`}
          </h2>
          <button
            type="button"
            aria-label="Next"
            onClick={() => (view === "month" ? shiftMonth(1) : shiftWeek(1))}
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
        <div
          role="group"
          aria-label="Calendar view"
          className="flex items-center gap-0.5 rounded-full border border-black/[0.08] bg-white p-0.5 text-xs font-medium shadow-none"
        >
          {(["month", "week"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className={`cursor-pointer rounded-full px-3 py-1.5 whitespace-nowrap capitalize transition-colors ${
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

      <div
        data-app-card
        className="mt-3 rounded-2xl border border-black/[0.08] bg-white p-3 shadow-none sm:p-4"
      >
        <div className="grid grid-cols-7 gap-1" aria-hidden="true">
          {WEEKDAY_HEADS.map((head) => (
            <span
              key={head}
              className="pb-1 text-center text-[11px] font-medium text-muted-foreground"
            >
              {head}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {visibleCells.map((date, index) => {
            if (!date) return <span key={`blank-${index}`} aria-hidden="true" />;
            const key = dateKeyOf(date);
            const hasPosts = scheduledByKey.has(key);
            const isToday = key === todayKey;
            return (
              <button
                key={key}
                type="button"
                aria-label={formatFullDate(date)}
                aria-pressed={key === selectedKey}
                onClick={() => setSelected(new Date(date.getFullYear(), date.getMonth(), date.getDate()))}
                className={dayButtonClass(date, key)}
              >
                <span className="text-sm font-semibold tabular-nums">
                  {date.getDate()}
                </span>
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${
                    hasPosts
                      ? isToday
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

      <section aria-labelledby="selected-day-heading" className="mt-5">
        <h2
          id="selected-day-heading"
          className="text-base font-semibold tracking-tight"
        >
          {formatFullDate(selected)}
        </h2>
        {selectedPosts.length === 0 ? (
          <div
            data-app-card
            className="mt-2.5 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none"
          >
            <p className="text-sm text-muted-foreground">
              Nothing scheduled on this day yet.
            </p>
            <Link
              href="/app/create?mode=post"
              className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              <Plus aria-hidden="true" className="size-4 shrink-0" />
              Create draft
            </Link>
          </div>
        ) : (
          <ul className="mt-2.5 space-y-2.5">
            {selectedPosts.map((post) => (
              <ScheduledPostRow key={post.id} post={post} />
            ))}
          </ul>
        )}
      </section>

      {approvedUnscheduled.length > 0 && (
        <section aria-labelledby="schedule-approved-heading" className="mt-5">
          <h2
            id="schedule-approved-heading"
            className="text-base font-semibold tracking-tight"
          >
            Schedule an approved post
          </h2>
          <ul className="mt-2.5 space-y-2">
            {approvedUnscheduled.map((post) => (
              <ApproveScheduleRow key={post.id} post={post} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
