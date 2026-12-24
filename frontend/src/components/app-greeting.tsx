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
      // Tint sampled from the PostKore P app icon gradient (deep #3803a1
      // through #7824e2 to highlight #e0a8fc), layered at soft opacity
      // over white; border uses the average logo purple at 22%.
      style={{
        backgroundImage:
          "linear-gradient(135deg, rgb(56 3 161 / 0.16) 0%, rgb(120 36 226 / 0.14) 55%, rgb(224 168 252 / 0.2) 100%)",
      }}
      className="app-card-arrive flex min-h-[170px] flex-col justify-between overflow-hidden rounded-2xl border border-[rgba(120,36,226,0.22)] bg-white p-5 shadow-none sm:min-h-[185px] sm:rounded-3xl"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="text-lg leading-snug font-semibold tracking-tight">
          {greeting}
        </h1>
        <span className="shrink-0 text-xs font-medium whitespace-nowrap text-foreground/80">
          {dateLabel}
        </span>
      </div>
      <p className="text-sm leading-snug text-foreground/80">
        Ready to plan your next post?
      </p>
    </section>
  );
}
