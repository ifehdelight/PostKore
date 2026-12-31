"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api-client";
import { getSupabaseClient } from "@/lib/supabase/client";
import { validateNextPath } from "@/lib/auth-validation";

/**
 * Single return target for Supabase email confirmation, password recovery
 * (fallback) and OAuth redirects. supabase-js detects the returning
 * session from the URL; we then route by profile handle state.
 */
export default function AuthCallbackPage() {
  const [message, setMessage] = useState("Signing you in...");

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (window.location.hash.includes("type=recovery")) {
        window.location.assign("/reset-password");
        return;
      }
      const params = new URLSearchParams(window.location.search);
      if (params.get("error")) {
        setMessage("This link has expired or is no longer valid.");
        return;
      }
      const next = validateNextPath(params.get("next"));
      const client = getSupabaseClient();
      if (!client) {
        window.location.assign("/login");
        return;
      }
      for (let attempt = 0; attempt < 12 && !cancelled; attempt += 1) {
        const { data } = await client.auth.getSession();
        if (data.session) {
          let handle: string | null = null;
          try {
            const me = await apiGet<{ handle?: string | null }>("/api/v1/me");
            handle = me.handle ?? null;
          } catch {
            handle = null;
          }
          const metadata = data.session.user.user_metadata?.username;
          if (!handle && typeof metadata === "string" && metadata) {
            handle = metadata;
          }
          if (!handle) {
            window.location.assign(
              `/onboarding/username${
                next ? `?next=${encodeURIComponent(next)}` : ""
              }`,
            );
            return;
          }
          window.location.assign(next ?? "/dashboard");
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      if (!cancelled) {
        setMessage("This link has expired or is no longer valid.");
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="flex min-h-[50dvh] items-center justify-center px-4">
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
    </main>
  );
}
