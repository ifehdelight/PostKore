"use client";

import { useEffect, useState } from "react";

function timeGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 22) return "Good evening";
  return "Hey there";
}

// The greeting and date depend on the visitor's local clock, so the server
// render (and first client paint) use calm neutral fallbacks and the local
// date and time-of-day greeting swap in after mount. That keeps server and
// client HTML identical on hydration with zero mismatch warnings.
export function AppGreeting({ username }: { username?: string | null }) {
  const [greeting, setGreeting] = useState("Hey there");
  const [dateLabel, setDateLabel] = useState("");

  useEffect(() => {
    const now = new Date();
    const base = timeGreeting(now.getHours());
    setGreeting(username ? `${base}, ${username}` : base);
    setDateLabel(
      new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(now),
    );
  }, [username]);

  return (
    <section aria-label="Greeting">
      <p className="min-h-4 text-[11px] font-semibold tracking-[0.08em] text-primary uppercase">
        {dateLabel}
      </p>
      <h1 className="mt-1.5 text-[1.75rem] leading-[1.15] font-bold tracking-tight sm:text-3xl">
        {greeting}
      </h1>
      <p className="mt-1.5 text-sm leading-snug text-muted-foreground">
        Here is your workspace for today.
      </p>
    </section>
  );
}
