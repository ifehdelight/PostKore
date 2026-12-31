"use client";

import { LogOut } from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
import { useWorkspaceState } from "@/components/workspace-provider";
import { WORKSPACE_BACKEND } from "@/lib/integration-flags";
import { useSupabaseSessionUser } from "@/lib/supabase/session";

/**
 * Sidebar account card. Legacy mode renders server-provided identity;
 * API mode prefers the hydrated backend profile and session email.
 * Renders nothing when signed out (matching the previous server layout).
 */
export function AppAccountCard({
  username,
  email,
}: {
  username: string | null;
  email: string | null;
}) {
  const state = useWorkspaceState();
  const { user: sessionUser } = useSupabaseSessionUser();
  const isApi = WORKSPACE_BACKEND === "api";

  const displayName = isApi
    ? state.personalInfo.displayName ||
      (state.personalInfo.handle ? `@${state.personalInfo.handle}` : "") ||
      (sessionUser?.username ? `@${sessionUser.username}` : "") ||
      sessionUser?.email ||
      email ||
      ""
    : username
      ? `@${username}`
      : "";
  const displayEmail = isApi
    ? sessionUser?.email || email || ""
    : (email ?? "");

  if (!displayName && !displayEmail) return null;

  return (
    <div className="rounded-3xl border border-[rgba(15,10,40,0.08)] bg-background p-4 shadow-none">
      <p className="truncate text-sm font-semibold">{displayName}</p>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">
        {displayEmail}
      </p>
      <SignOutButton
        formClassName="mt-3.5"
        className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-3 text-[13px] font-semibold whitespace-nowrap transition-colors hover:border-primary/50"
      >
        <LogOut aria-hidden="true" className="size-4 shrink-0" />
        Log out
      </SignOutButton>
    </div>
  );
}
