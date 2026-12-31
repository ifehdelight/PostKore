"use client";

import { useEffect } from "react";
import { apiGet } from "@/lib/api-client";
import { getSupabaseClient } from "@/lib/supabase/client";

/**
 * Supabase-mode /dashboard shim: signed-out users go to login, users
 * without a profile handle go to onboarding, everyone else to /app/home.
 */
export function DashboardRedirect() {
  useEffect(() => {
    let cancelled = false;
    async function run() {
      const client = getSupabaseClient();
      if (!client) {
        window.location.assign("/login?next=/dashboard");
        return;
      }
      const { data } = await client.auth.getSession();
      if (cancelled) return;
      if (!data.session) {
        window.location.assign("/login?next=/dashboard");
        return;
      }
      let handle: string | null = null;
      try {
        const me = await apiGet<{ handle?: string | null }>("/api/v1/me");
        handle = me.handle ?? null;
      } catch {
        handle = null;
      }
      if (cancelled) return;
      const metadata = data.session.user.user_metadata?.username;
      if (!handle && typeof metadata === "string" && metadata) {
        handle = metadata;
      }
      window.location.assign(handle ? "/app/home" : "/onboarding/username");
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <p role="status" className="text-sm text-muted-foreground">
      Redirecting...
    </p>
  );
}
