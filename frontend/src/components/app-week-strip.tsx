"use client";

import { ArrowRight, CalendarDays, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type WeekDay = {
  letter: string;
  dayNumber: number;
  isToday: boolean;
  dateKey: string;
};

const WEEKDAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"] as const;

// No scheduled-posts data source exists yet, so no day ever shows a dot.
// The set stays empty until real scheduled dates are supplied.
const scheduledDateKeys: ReadonlySet<string> = new Set();

function mondayOf(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return d;
}

function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Week dates depend on the local calendar, so they are computed after
// mount. The server render shows the weekday letters with empty numbers
// and no highlight, keeping server and client HTML identical on hydration.
export function AppWeekStrip() {
  const [days, setDays] = useState<WeekDay[] | null>(null);

  useEffect(() => {
    const now = new Date();
    const monday = mondayOf(now);
    const todayKey = dateKey(now);
    setDays(
      WEEKDAY_LETTERS.map((letter, index) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);
        const key = dateKey(date);
        return {
          letter,
          dayNumber: date.getDate(),
          isToday: key === todayKey,
          dateKey: key,
        };
      }),
    );
  }, []);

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
        <div className="grid grid-cols-7 gap-1 px-3 py-3" aria-hidden="true">
          {WEEKDAY_LETTERS.map((letter, index) => {
            const day = days?.[index];
            const isToday = day?.isToday ?? false;
            const hasScheduled =
              day !== undefined && scheduledDateKeys.has(day.dateKey);
            return (
              <span
                key={index}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 ${
                  isToday
                    ? "bg-primary text-white"
                    : "text-foreground"
                }`}
              >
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
              </span>
            );
          })}
        </div>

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
      </div>
    </section>
  );
}
