/**
 * Integration rollout switches. During the frontend integration migration
 * these select between the legacy Next.js scaffolding and the
 * Supabase/FastAPI stack. They are removed once legacy code is deleted
 * and the new stack becomes the only path.
 */
export type AuthBackendMode = "legacy" | "supabase";
export type WorkspaceBackendMode = "legacy" | "api";

export const AUTH_BACKEND: AuthBackendMode =
  process.env.NEXT_PUBLIC_AUTH_BACKEND === "supabase"
    ? "supabase"
    : "legacy";

export const WORKSPACE_BACKEND: WorkspaceBackendMode =
  process.env.NEXT_PUBLIC_WORKSPACE_BACKEND === "api" ? "api" : "legacy";
