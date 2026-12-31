"use client";

import { User } from "lucide-react";
import Link from "next/link";
import { useWorkspaceState } from "@/components/workspace-provider";
import { WORKSPACE_BACKEND } from "@/lib/integration-flags";

/**
 * Mobile header profile avatar. Legacy mode uses the server-provided
 * username; API mode prefers the hydrated backend profile handle.
 */
export function AppAvatar({ username }: { username: string | null }) {
  const state = useWorkspaceState();
  const isApi = WORKSPACE_BACKEND === "api";
  const handle = isApi
    ? state.personalInfo.handle ||
      state.personalInfo.displayName ||
      username
    : username;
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
