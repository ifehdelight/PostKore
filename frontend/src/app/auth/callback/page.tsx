"use client";

import { useEffect, useState } from "react";
import { useSupabaseSessionUser } from "@/lib/supabase/session";
import { validateNextPath } from "@/lib/auth-validation";

/**
 * Single return target for Supabase email confirmation, password recovery
 * (fallback) and OAuth redirects. supabase-js detects the returning
 * session from the URL; we then route by profile handle state, which the
 * session hook resolves from the backend profile.
 */
export default function AuthCallbackPage() {
  const { user, loading } = useSupabaseSessionUser();
  const [message, setMessage] = useState("Signing you in...");
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), 10000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) {
      window.location.assign("/reset-password");
      return;
    }
    const params = new URLSearchParams(window.location.search);
    if (params.get("error")) {
      setMessage("This link has expired or is no longer valid.");
      return;
    }
    if (loading) return;
    if (!user) {
      if (timedOut) {
        setMessage("This link has expired or is no longer valid.");
      }
      return;
    }
    const next = validateNextPath(params.get("next"));
    window.location.assign(
      user.username
        ? (next ?? "/dashboard")
        : `/onboarding/username${
            next ? `?next=${encodeURIComponent(next)}` : ""
          }`,
    );
  }, [loading, user, timedOut]);

  return (
    <main className="flex min-h-[50dvh] items-center justify-center px-4">
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
    </main>
  );
}
