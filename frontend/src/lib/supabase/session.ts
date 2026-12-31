"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { apiGet } from "@/lib/api-client";
import { getSupabaseClient } from "@/lib/supabase/client";

export interface SessionUserInfo {
  email: string;
  username: string | null;
  termsAccepted: boolean;
}

function sessionInfoFromUser(supabaseUser: User): SessionUserInfo {
  const metadata = supabaseUser.user_metadata ?? {};
  const username =
    typeof metadata.username === "string" && metadata.username
      ? metadata.username
      : null;
  return {
    email: supabaseUser.email ?? "",
    username,
    termsAccepted: typeof metadata.termsAcceptedAt === "string",
  };
}

/**
 * Current Supabase session user for header/gate UI. Username prefers the
 * backend profile handle (authoritative) and falls back to signup metadata.
 */
export function useSupabaseSessionUser(): {
  user: SessionUserInfo | null;
  loading: boolean;
} {
  const [user, setUser] = useState<SessionUserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }
    let cancelled = false;

    async function resolve(supabaseUser: User | null) {
      if (!supabaseUser) {
        if (!cancelled) {
          setUser(null);
          setLoading(false);
        }
        return;
      }
      const info = sessionInfoFromUser(supabaseUser);
      try {
        const me = await apiGet<{ handle?: string | null }>("/api/v1/me");
        if (me.handle) info.username = me.handle;
      } catch {
        // Backend unreachable or not configured: metadata still applies.
      }
      if (!cancelled) {
        setUser(info);
        setLoading(false);
      }
    }

    void client.auth
      .getSession()
      .then(({ data }) => resolve(data.session?.user ?? null));
    const { data: subscription } = client.auth.onAuthStateChange(
      (_event, session) => {
        void resolve(session?.user ?? null);
      },
    );
    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, []);

  return { user, loading };
}
