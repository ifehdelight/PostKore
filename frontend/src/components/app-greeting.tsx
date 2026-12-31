"use client";

import { PenLine } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useWorkspaceState } from "@/components/workspace-provider";
import { WORKSPACE_BACKEND } from "@/lib/integration-flags";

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
  const state = useWorkspaceState();
  const effectiveUsername =
    username ??
    (WORKSPACE_BACKEND === "api"
      ? state.personalInfo.displayName ||
        (state.personalInfo.handle ? `@${state.personalInfo.handle}` : null)
      : null);

  useEffect(() => {
    const now = new Date();
    const base = timeGreeting(now.getHours());
    setGreeting(effectiveUsername ? `${base}, ${effectiveUsername}` : base);
    setDateLabel(
      new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(now),
    );
  }, [effectiveUsername]);

  return (
    <section aria-label="Greeting">
      <p className="min-h-4 text-[11px] font-semibold tracking-[0.08em] text-primary uppercase">
        {dateLabel}
      </p>
      <h1 className="mt-1 text-[1.7rem] leading-[1.15] font-bold tracking-tight sm:text-3xl">
        {greeting}
      </h1>
      <Link
        href="/app/create?workflow=create_for_me"
        className="mt-3 flex h-11 w-full items-center justify-between gap-2 rounded-full border border-black/10 bg-white px-4 text-left shadow-none transition-[border-color,transform] duration-150 hover:border-primary/40 active:scale-[0.99]"
      >
        <span className="truncate text-sm text-muted-foreground">
          Drop an idea for a post...
        </span>
        <PenLine
          aria-hidden="true"
          className="size-[17px] shrink-0 text-primary/70"
        />
      </Link>
    </section>
  );
}
