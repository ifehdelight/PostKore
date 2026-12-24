"use client";

import { useEffect, useState } from "react";

function timeGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 22) return "Good evening";
  return "Hey there";
}

// The greeting and date depend on the visitor's local clock, so the server
// render (and first client paint) use the neutral fallback and the local
// time-of-day greeting swaps in after mount. That keeps server and client
// HTML identical on hydration with zero mismatch warnings.
export function AppGreeting({ username }: { username?: string | null }) {
  const [greeting, setGreeting] = useState("Hey there");
  const [dateLabel, setDateLabel] = useState("");

  useEffect(() => {
    const now = new Date();
    const base = timeGreeting(now.getHours());
    setGreeting(username ? `${base}, ${username}` : base);
    setDateLabel(
      new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(now),
    );
  }, [username]);

  return (
    <section
      data-app-card
      aria-label="Greeting"
      className="app-card-arrive overflow-hidden rounded-2xl border border-[rgba(15,10,40,0.08)] bg-surface px-4 py-3.5 shadow-none sm:rounded-3xl"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="text-lg leading-snug font-semibold tracking-tight">
          {greeting}
        </h1>
        <span className="shrink-0 text-xs font-medium whitespace-nowrap text-muted-foreground">
          {dateLabel}
        </span>
      </div>
      <p className="mt-1 text-sm leading-snug text-muted-foreground">
        Ready to plan your next post?
      </p>
    </section>
  );
}
