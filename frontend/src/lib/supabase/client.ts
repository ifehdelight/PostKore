import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

/**
 * Browser Supabase client (singleton). Returns null when the public env
 * vars are not configured, so callers can fall back to legacy mode during
 * the integration rollout. The session (including refresh token) is held
 * by supabase-js; access tokens are sent to FastAPI as Bearer tokens.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (browserClient) return browserClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !publishableKey) return null;
  browserClient = createClient(url, publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      // Single-tab app: bypass the cross-tab navigator lock, whose
      // contention with concurrent getSession() calls can stall boot.
      lock: async (_name, _acquireTimeout, fn) => fn(),
    },
  });
  return browserClient;
}

let cachedToken: { token: string; expiresAt: number } | null = null;
let tokenFlight: Promise<string | null> | null = null;

export function clearAccessTokenCache(): void {
  cachedToken = null;
}

export async function getAccessToken(): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiresAt > nowSeconds + 30) {
    return cachedToken.token;
  }
  if (tokenFlight) {
    console.log("[diag] token flight join");
    return tokenFlight;
  }
  console.log("[diag] token flight start");
  tokenFlight = (async () => {
    const { data } = await client.auth.getSession();
    console.log("[diag] token flight resolved", Boolean(data.session));
    const session = data.session;
    if (!session) {
      cachedToken = null;
      return null;
    }
    cachedToken = {
      token: session.access_token,
      expiresAt: session.expires_at ?? nowSeconds + 3600,
    };
    return session.access_token;
  })().finally(() => {
    tokenFlight = null;
  });
  return tokenFlight;
}
