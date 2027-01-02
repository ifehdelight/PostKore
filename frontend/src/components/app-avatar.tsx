"use client";

import { User } from "lucide-react";
import Link from "next/link";
import { useWorkspaceState } from "@/components/workspace-provider";

/** Mobile header profile avatar from the hydrated backend profile. */
export function AppAvatar() {
  const state = useWorkspaceState();
  const handle =
    state.personalInfo.handle || state.personalInfo.displayName || "";
  const label = handle
    ? `Profile ${handle.startsWith("@") ? handle : `@${handle}`}`
    : "Profile";
  const initial = handle
    ? handle.replace(/^@/, "").charAt(0).toUpperCase()
    : "";

  return (
    <Link
      href="/app/profile"
      aria-label={label}
      className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-accent text-primary shadow-none transition-transform duration-150 active:scale-95"
    >
      {initial ? (
        <span aria-hidden="true" className="text-[13px] leading-none font-bold">
          {initial}
        </span>
      ) : (
        <User aria-hidden="true" className="size-4" />
      )}
    </Link>
  );
}
