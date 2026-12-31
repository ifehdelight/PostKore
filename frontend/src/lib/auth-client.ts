import {
  AUTH_BACKEND,
} from "@/lib/integration-flags";
import { API_BASE_URL, ApiError, apiGet, apiPatch } from "@/lib/api-client";
import {
  clearAccessTokenCache,
  getAccessToken,
  getSupabaseClient,
  setAccessTokenSession,
} from "@/lib/supabase/client";
import {
  canonicalUsername,
  validateNextPath,
  validateUsername,
} from "@/lib/auth-validation";

export type AuthFieldErrors = Partial<
  Record<"username" | "email" | "password" | "confirmPassword" | "terms" | "identifier", string>
>;

export type AuthClientResult =
  | {
      ok: true;
      message?: string;
      requiresVerification?: boolean;
      username?: string | null;
      next?: string | null;
    }
  | {
      ok: false;
      message: string;
      code?: string;
      email?: string;
      fieldErrors?: AuthFieldErrors;
    };

export type UsernameAvailability =
  | { status: "available" | "taken" | "invalid"; message: string }
  | { status: "error"; message: string };

const UNAVAILABLE_MESSAGE =
  "Sign-in is not available right now. Please try again later.";

// --- Legacy Next.js auth (retained until the integration cutover) ---------

async function postJson(
  path: string,
  body: Record<string, unknown>,
): Promise<AuthClientResult> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => null)) as
      | (AuthClientResult & { message?: string })
      | null;
    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        message:
          data && "message" in data && data.message
            ? data.message
            : "Something went wrong. Please try again.",
        code: data && "code" in data ? data.code : undefined,
        email: data && "email" in data ? data.email : undefined,
        fieldErrors:
          data && "fieldErrors" in data ? data.fieldErrors : undefined,
      };
    }
    return data;
  } catch {
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}

function signInLegacy(input: {
  identifier: string;
  password: string;
  next?: string | null;
  plan?: string | null;
}): Promise<AuthClientResult> {
  return postJson("/api/auth/login", input);
}

function signUpLegacy(input: {
  username: string;
  email: string;
  password: string;
  plan?: string | null;
}): Promise<AuthClientResult> {
  return postJson("/api/auth/signup", { ...input, termsAccepted: true });
}

function requestPasswordResetLegacy(email: string): Promise<AuthClientResult> {
  return postJson("/api/auth/forgot", { email });
}

function resetPasswordLegacy(
  token: string,
  password: string,
): Promise<AuthClientResult> {
  return postJson("/api/auth/reset", { token, password });
}

function resendVerificationLegacy(email: string): Promise<AuthClientResult> {
  return postJson("/api/auth/resend-verification", { email });
}

function saveOnboardingUsernameLegacy(input: {
  username: string;
  termsAccepted: boolean;
  plan?: string | null;
}): Promise<AuthClientResult> {
  return postJson("/api/auth/onboarding", input);
}

async function checkUsernameLegacy(
  username: string,
  signal?: AbortSignal,
): Promise<UsernameAvailability> {
  try {
    const response = await fetch(
      `/api/auth/username?username=${encodeURIComponent(username)}`,
      { signal },
    );
    const data = (await response.json().catch(() => null)) as UsernameAvailability | null;
    if (!data) return { status: "error", message: "Could not check. Try again soon." };
    return data;
  } catch {
    return { status: "error", message: "Could not check. Try again soon." };
  }
}

// --- Supabase auth ----------------------------------------------------------

function siteOrigin(): string {
  return window.location.origin;
}

async function fetchProfileHandle(): Promise<string | null> {
  try {
    const me = await apiGet<{ handle?: string | null }>("/api/v1/me");
    return me.handle ?? null;
  } catch {
    return null;
  }
}

async function signInSupabase(input: {
  identifier: string;
  password: string;
  next?: string | null;
  plan?: string | null;
}): Promise<AuthClientResult> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, message: UNAVAILABLE_MESSAGE };
  const email = input.identifier.trim().toLowerCase();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password: input.password,
  });
  if (error || !data.session) {
    if (error && /email not confirmed/i.test(error.message)) {
      return {
        ok: false,
        code: "verify_email",
        email,
        message: "Please verify your email before logging in.",
      };
    }
    return { ok: false, message: "Invalid email or password." };
  }
  setAccessTokenSession(data.session);
  const metadataUsername =
    typeof data.user?.user_metadata?.username === "string"
      ? (data.user.user_metadata.username as string)
      : null;
  const handle = await fetchProfileHandle();
  return {
    ok: true,
    username: handle ?? metadataUsername,
    next: input.next ?? null,
  };
}

async function signUpSupabase(input: {
  username: string;
  email: string;
  password: string;
  plan?: string | null;
}): Promise<AuthClientResult> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, message: UNAVAILABLE_MESSAGE };
  const validation = validateUsername(input.username);
  if (validation.error) {
    return {
      ok: false,
      message: validation.error,
      fieldErrors: { username: validation.error },
    };
  }
  const email = input.email.trim().toLowerCase();
  const { data, error } = await client.auth.signUp({
    email,
    password: input.password,
    options: {
      data: {
        username: validation.canonical,
        termsAcceptedAt: new Date().toISOString(),
        ...(input.plan ? { plan: input.plan } : {}),
      },
      emailRedirectTo: `${siteOrigin()}/auth/callback`,
    },
  });
  if (error) {
    if (/already registered|already exists/i.test(error.message)) {
      return {
        ok: false,
        message: "An account with this email already exists. Log in instead.",
        fieldErrors: {
          email: "An account with this email already exists.",
        },
      };
    }
    return {
      ok: false,
      message: "Could not create your account. Please try again.",
    };
  }
  if (data.session) {
    setAccessTokenSession(data.session);
    try {
      await apiPatch("/api/v1/me", { handle: validation.canonical });
    } catch {
      // Handle sync retries on first app hydration.
    }
    return { ok: true, username: validation.canonical, next: null };
  }
  return {
    ok: true,
    requiresVerification: true,
    username: validation.canonical,
  };
}

async function requestPasswordResetSupabase(
  email: string,
): Promise<AuthClientResult> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, message: UNAVAILABLE_MESSAGE };
  await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${siteOrigin()}/reset-password`,
  });
  return { ok: true };
}

async function resetPasswordSupabase(
  _token: string,
  password: string,
): Promise<AuthClientResult> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, message: UNAVAILABLE_MESSAGE };
  const { data } = await client.auth.getSession();
  if (!data.session) {
    return {
      ok: false,
      code: "invalid_token",
      message: "This link has expired or is no longer valid.",
    };
  }
  const { error } = await client.auth.updateUser({ password });
  if (error) {
    return {
      ok: false,
      message: "Could not update your password. Please try again.",
    };
  }
  return { ok: true, message: "Password updated." };
}

async function resendVerificationSupabase(
  email: string,
): Promise<AuthClientResult> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, message: UNAVAILABLE_MESSAGE };
  const { error } = await client.auth.resend({
    type: "signup",
    email: email.trim(),
    options: { emailRedirectTo: `${siteOrigin()}/auth/callback` },
  });
  if (error) {
    if (/rate limit/i.test(error.message)) {
      return {
        ok: false,
        message: "Please wait a moment before requesting another email.",
      };
    }
    return { ok: false, message: "Could not resend the verification email." };
  }
  return {
    ok: true,
    message:
      "If an account exists for that email, a verification link is on its way.",
  };
}

async function saveOnboardingUsernameSupabase(input: {
  username: string;
  termsAccepted: boolean;
  plan?: string | null;
}): Promise<AuthClientResult> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, message: UNAVAILABLE_MESSAGE };
  const validation = validateUsername(input.username);
  if (validation.error) {
    return {
      ok: false,
      message: validation.error,
      fieldErrors: { username: validation.error },
    };
  }
  const canonical = validation.canonical;
  try {
    const availability = await apiGet<{
      available: boolean;
      message?: string | null;
    }>(`/api/v1/me/username-availability?handle=${encodeURIComponent(canonical)}`);
    if (!availability.available) {
      const message = availability.message ?? "That username is taken.";
      return { ok: false, message, fieldErrors: { username: message } };
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return {
        ok: false,
        message: "Your session has expired. Log in again.",
      };
    }
    return {
      ok: false,
      message: "Could not check that username. Please try again.",
      fieldErrors: { username: "Could not check that username." },
    };
  }
  await client.auth.updateUser({
    data: {
      username: canonical,
      ...(input.termsAccepted
        ? { termsAcceptedAt: new Date().toISOString() }
        : {}),
    },
  });
  try {
    await apiPatch("/api/v1/me", { handle: canonical });
  } catch (error) {
    if (error instanceof ApiError && error.code === "USERNAME_TAKEN") {
      return {
        ok: false,
        message: "That username is taken.",
        fieldErrors: { username: "That username is taken." },
      };
    }
    if (error instanceof ApiError && error.status === 400) {
      return {
        ok: false,
        message: error.message,
        fieldErrors: { username: error.message },
      };
    }
    // Metadata is saved; the profile handle syncs on app hydration.
  }
  return { ok: true, username: canonical };
}

async function checkUsernameSupabase(
  username: string,
  signal?: AbortSignal,
): Promise<UsernameAvailability> {
  const validation = validateUsername(username);
  if (validation.error) {
    return { status: "invalid", message: validation.error };
  }
  const token = await getAccessToken();
  if (!token) {
    return { status: "error", message: "Could not check. Try again soon." };
  }
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/me/username-availability?handle=${encodeURIComponent(validation.canonical)}`,
      { headers: { Authorization: `Bearer ${token}` }, signal },
    );
    const payload = (await response.json().catch(() => null)) as {
      data?: { available?: boolean; message?: string | null };
    } | null;
    const availability = payload?.data;
    if (!availability) {
      return { status: "error", message: "Could not check. Try again soon." };
    }
    if (availability.available) {
      return { status: "available", message: "Username is available." };
    }
    return {
      status: "taken",
      message: availability.message ?? "That username is taken.",
    };
  } catch {
    return { status: "error", message: "Could not check. Try again soon." };
  }
}

// --- Dispatchers ------------------------------------------------------------

export function signIn(input: {
  identifier: string;
  password: string;
  next?: string | null;
  plan?: string | null;
}): Promise<AuthClientResult> {
  return AUTH_BACKEND === "supabase"
    ? signInSupabase(input)
    : signInLegacy(input);
}

export function signUp(input: {
  username: string;
  email: string;
  password: string;
  plan?: string | null;
}): Promise<AuthClientResult> {
  return AUTH_BACKEND === "supabase"
    ? signUpSupabase(input)
    : signUpLegacy(input);
}

export function requestPasswordReset(
  email: string,
): Promise<AuthClientResult> {
  return AUTH_BACKEND === "supabase"
    ? requestPasswordResetSupabase(email)
    : requestPasswordResetLegacy(email);
}

export function resetPassword(
  token: string,
  password: string,
): Promise<AuthClientResult> {
  return AUTH_BACKEND === "supabase"
    ? resetPasswordSupabase(token, password)
    : resetPasswordLegacy(token, password);
}

export function resendVerification(
  email: string,
): Promise<AuthClientResult> {
  return AUTH_BACKEND === "supabase"
    ? resendVerificationSupabase(email)
    : resendVerificationLegacy(email);
}

export function saveOnboardingUsername(input: {
  username: string;
  termsAccepted: boolean;
  plan?: string | null;
}): Promise<AuthClientResult> {
  return AUTH_BACKEND === "supabase"
    ? saveOnboardingUsernameSupabase(input)
    : saveOnboardingUsernameLegacy(input);
}

export function checkUsername(
  username: string,
  signal?: AbortSignal,
): Promise<UsernameAvailability> {
  if (AUTH_BACKEND === "supabase") {
    return checkUsernameSupabase(username, signal);
  }
  return checkUsernameLegacy(username, signal);
}

export async function signInWithGoogle(input: {
  next?: string | null;
  plan?: string | null;
  from?: "login" | "signup";
}): Promise<AuthClientResult> {
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, message: "Google sign-in is not available right now." };
  }
  const params = new URLSearchParams();
  const safeNext = validateNextPath(input.next ?? null);
  if (safeNext) params.set("next", safeNext);
  if (input.plan) params.set("plan", input.plan);
  if (input.from) params.set("from", input.from);
  const query = params.toString();
  const redirectTo = `${siteOrigin()}/auth/callback${query ? `?${query}` : ""}`;
  const { error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error) {
    return { ok: false, message: "Google sign-in is not available right now." };
  }
  return { ok: true };
}

export async function signOutUser(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  clearAccessTokenCache();
  await client.auth.signOut();
}

export { canonicalUsername };
