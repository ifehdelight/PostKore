"use client";

import { useEffect, useState } from "react";

const INSPIRATION_LINES = [
  "Good writing starts messy. Put the idea down first, polish it later.",
  "One clear thought beats five rushed posts.",
  "Consistency matters more than posting everything at once.",
  "Keep your original voice intact. Edit only what feels right.",
  "Small, steady updates build trust faster than big announcements.",
  "Draft when inspiration hits. Schedule when you are ready.",
  "Write for one reader first. Reach follows clarity.",
  "Good posts come from finished thoughts, not forced frequency.",
  "Leave room to edit. The second look makes it yours.",
  "Review calmly. Nothing posts until you say so.",
] as const;

function timeGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 22) return "Good evening";
  return "Hey there";
}

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86_400_000);
}

// The greeting and date depend on the visitor's local clock, so the server
// render (and first client paint) use the neutral fallback and the local
// time-of-day greeting swaps in after mount. That keeps server and client
// HTML identical on hydration with zero mismatch warnings.
export function AppGreeting({ username }: { username?: string | null }) {
  const [greeting, setGreeting] = useState("Hey there");
  const [dateLabel, setDateLabel] = useState("");
  const [inspiration, setInspiration] = useState<string>(
    INSPIRATION_LINES[0],
  );

  useEffect(() => {
    const now = new Date();
    const base = timeGreeting(now.getHours());
    setGreeting(username ? `${base}, ${username}` : base);
    setDateLabel(
      new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      }).format(now),
    );
    setInspiration(
      INSPIRATION_LINES[dayOfYear(now) % INSPIRATION_LINES.length],
    );
  }, [username]);

  return (
    <section
      data-app-card
      aria-label="Greeting"
      className="app-card-arrive relative overflow-hidden rounded-3xl border border-[rgba(15,10,40,0.08)] bg-[linear-gradient(160deg,#ffffff_0%,#f7f5fc_100%)] px-5 py-5 shadow-none dark:border-[rgba(255,255,255,0.10)] dark:bg-[#171622] sm:px-6 sm:py-6"
    >
      <div
        aria-hidden="true"
        className="app-grid-texture pointer-events-none absolute inset-0 [mask-image:radial-gradient(65%_85%_at_100%_0%,black,transparent)]"
      />
      <div className="relative">
        <p className="min-h-4 text-xs font-medium text-muted-foreground">
          {dateLabel}
        </p>
        <h1 className="mt-1 text-[1.4rem] leading-[1.2] font-bold tracking-tight sm:text-2xl">
          {greeting}
        </h1>
        <p className="mt-2 max-w-[52ch] text-sm leading-[1.55] text-muted-foreground">
          {inspiration}
        </p>
      </div>
    </section>
  );
}
