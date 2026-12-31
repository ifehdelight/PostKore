import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

interface CachedSession {
  token: string;
  expiresAt: number;
}

let cachedSession: CachedSession | null = null;
const sessionListeners = new Set<(session: CachedSession | null) => void>();
let subscriptionStarted = false;

function notifySessionListeners() {
  for (const listener of sessionListeners) listener(cachedSession);
}

export function setAccessTokenSession(
  session: { access_token: string; expires_at?: number } | null,
): void {
  cachedSession = session
    ? {
        token: session.access_token,
        expiresAt:
          session.expires_at ?? Math.floor(Date.now() / 1000) + 3600,
      }
    : null;
  notifySessionListeners();
}

export function clearAccessTokenCache(): void {
  setAccessTokenSession(null);
}

export function getCachedAccessToken(): string | null {
  if (!cachedSession) return null;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return cachedSession.expiresAt > nowSeconds + 30
    ? cachedSession.token
    : null;
}

export function subscribeAccessToken(
  listener: (session: CachedSession | null) => void,
): () => void {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

function ensureSessionSubscription(client: SupabaseClient): void {
  if (subscriptionStarted) return;
  subscriptionStarted = true;
  client.auth.onAuthStateChange((_event, session) => {
    setAccessTokenSession(session);
  });
}

/**
 * Browser Supabase client (singleton). Returns null when the public env
 * vars are not configured, so callers can fall back to legacy mode during
 * the integration rollout. The session is tracked from auth state events
 * into a local cache; hot paths read the cache instead of calling
 * getSession() concurrently.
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
    },
  });
  ensureSessionSubscription(browserClient);
  return browserClient;
}

let tokenFlight: Promise<string | null> | null = null;

export async function getAccessToken(): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const cached = getCachedAccessToken();
  console.log("[diag-tok] enter", Boolean(cached), Boolean(tokenFlight));
  if (cached) return cached;
  if (tokenFlight) {
    console.log("[diag-tok] join flight");
    return tokenFlight;
  }
  console.log("[diag-tok] start flight");
  tokenFlight = (async () => {
    try {
      const { data } = await Promise.race([
        client.auth.getSession(),
        new Promise<never>((_resolve, reject) =>
          setTimeout(() => reject(new Error("getSession timed out.")), 5000),
        ),
      ]);
      if (data.session) {
        setAccessTokenSession(data.session);
        return data.session.access_token;
      }
      return null;
    } catch {
      return cachedSession?.token ?? null;
    }
  })().finally(() => {
    tokenFlight = null;
  });
  return tokenFlight;
}

export async function waitForAccessToken(
  timeoutMs: number,
): Promise<string | null> {
  const immediate = getCachedAccessToken();
  if (immediate) return immediate;
  const client = getSupabaseClient();
  if (!client) return null;
  ensureSessionSubscription(client);
  return new Promise((resolve) => {
    const unsubscribe = subscribeAccessToken((session) => {
      if (session) {
        unsubscribe();
        resolve(session.token);
      }
    });
    setTimeout(() => {
      unsubscribe();
      resolve(getCachedAccessToken());
    }, timeoutMs);
  });
}
