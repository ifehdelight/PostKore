"use client";

import { useEffect, useState } from "react";
import { useSupabaseSessionUser } from "@/lib/supabase/session";

/**
 * Supabase-mode /dashboard shim: signed-out users go to login, users
 * without a profile handle go to onboarding, everyone else to /app/home.
 */
export function DashboardRedirect() {
  const { user, loading } = useSupabaseSessionUser();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), 10000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (timedOut) {
        window.location.assign("/login?next=/dashboard");
      }
      return;
    }
    window.location.assign(user.username ? "/app/home" : "/onboarding/username");
  }, [loading, user, timedOut]);

  return (
    <p role="status" className="text-sm text-muted-foreground">
      Redirecting...
    </p>
  );
}
