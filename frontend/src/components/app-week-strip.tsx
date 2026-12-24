"use client";

import { ArrowRight, CalendarDays, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { localDateKey } from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";

type WeekDay = {
  letter: string;
  dayNumber: number;
  isToday: boolean;
  dateKey: string;
  label: string;
};

const WEEKDAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"] as const;

function keyOfLocalDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function mondayOf(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return d;
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

// Week dates depend on the local calendar, so they are computed after
// mount. The server render shows the weekday letters with empty numbers
// and no highlight, keeping server and client HTML identical on hydration.
// Day pills link to the calendar; dots appear only on days with real
// scheduled posts from the shared workspace store.
export function AppWeekStrip() {
  const state = useWorkspaceState();
  const [days, setDays] = useState<WeekDay[] | null>(null);

  useEffect(() => {
    const now = new Date();
    const monday = mondayOf(now);
    const todayKey = localDateKey(now.toISOString());
    setDays(
      WEEKDAY_LETTERS.map((letter, index) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);
        const key = keyOfLocalDate(date);
        return {
          letter,
          dayNumber: date.getDate(),
          isToday: key === todayKey,
          dateKey: key,
          label: new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          }).format(date),
        };
      }),
    );
  }, []);

  const scheduledKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const post of state.posts) {
      if (post.status === "scheduled" && post.scheduledFor) {
        keys.add(localDateKey(post.scheduledFor));
      }
    }
    return keys;
  }, [state.posts]);

  const nextPost = useMemo(() => {
    const scheduled = state.posts
      .filter((post) => post.status === "scheduled" && post.scheduledFor)
      .sort((a, b) => (a.scheduledFor ?? "").localeCompare(b.scheduledFor ?? ""));
    if (scheduled.length === 0) return null;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return (
      scheduled.find(
        (post) => new Date(post.scheduledFor ?? "").getTime() >= startOfToday.getTime(),
      ) ?? scheduled[0]
    );
  }, [state.posts]);

  return (
    <section aria-labelledby="up-next-heading" className="mt-5">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2
          id="up-next-heading"
          className="text-base font-semibold tracking-tight"
        >
          Up next
        </h2>
        <Link
          href="/app/calendar"
          className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap text-primary"
        >
          Calendar
          <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
        </Link>
      </div>

      <div
        data-app-card
        className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-none"
      >
        <div className="grid grid-cols-7 gap-1 px-3 py-3">
          {WEEKDAY_LETTERS.map((letter, index) => {
            const day = days?.[index];
            const isToday = day?.isToday ?? false;
            const hasScheduled =
              day !== undefined && scheduledKeys.has(day.dateKey);
            const className = `flex flex-col items-center gap-0.5 rounded-xl py-1.5 transition-transform duration-150 active:scale-95 ${
              isToday ? "bg-primary text-white" : "text-foreground hover:bg-black/[0.04]"
            }`;
            const inner = (
              <>
                <span
                  className={`text-[11px] leading-none ${
                    isToday ? "text-white/80" : "text-muted-foreground"
                  }`}
                >
                  {letter}
                </span>
                <span className="min-h-4 text-xs leading-none font-semibold tabular-nums">
                  {day ? day.dayNumber : ""}
                </span>
                <span
                  className={`size-1 rounded-full ${
                    hasScheduled
                      ? isToday
                        ? "bg-white"
                        : "bg-primary"
                      : "bg-transparent"
                  }`}
                />
              </>
            );
            return day ? (
              <Link
                key={index}
                href={`/app/calendar?date=${day.dateKey}`}
                aria-label={day.label}
                aria-current={isToday ? "date" : undefined}
                className={className}
              >
                {inner}
              </Link>
            ) : (
              <span key={index} className={className} aria-hidden="true">
                {inner}
              </span>
            );
          })}
        </div>

        {nextPost && nextPost.scheduledFor ? (
          <Link
            href={`/app/calendar?date=${localDateKey(nextPost.scheduledFor)}`}
            className="flex items-center justify-between gap-2 border-t border-black/[0.08] px-3.5 py-2.5"
          >
            <span className="flex min-w-0 items-center gap-2">
              <CalendarDays
                aria-hidden="true"
                className="size-[15px] shrink-0 text-muted-foreground"
              />
              <span className="truncate text-xs text-foreground sm:text-sm">
                <span className="font-medium">
                  {nextPost.title || "Untitled post"}
                </span>
                <span className="text-muted-foreground">
                  {" "}
                  · {formatDay(nextPost.scheduledFor)} at{" "}
                  {formatTime(nextPost.scheduledFor)}
                </span>
              </span>
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-[15px] shrink-0 text-muted-foreground"
            />
          </Link>
        ) : (
          <Link
            href="/app/calendar"
            className="flex items-center justify-between gap-2 border-t border-black/[0.08] px-3.5 py-2.5"
          >
            <span className="flex min-w-0 items-center gap-2">
              <CalendarDays
                aria-hidden="true"
                className="size-[15px] shrink-0 text-muted-foreground"
              />
              <span className="truncate text-xs text-muted-foreground sm:text-sm">
                Nothing scheduled this week
              </span>
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-[15px] shrink-0 text-muted-foreground"
            />
          </Link>
        )}
      </div>
    </section>
  );
}
