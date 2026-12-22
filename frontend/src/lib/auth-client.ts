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

export function signIn(input: {
  identifier: string;
  password: string;
  next?: string | null;
  plan?: string | null;
}): Promise<AuthClientResult> {
  return postJson("/api/auth/login", input);
}

export function signUp(input: {
  username: string;
  email: string;
  password: string;
  plan?: string | null;
}): Promise<AuthClientResult> {
  return postJson("/api/auth/signup", { ...input, termsAccepted: true });
}

export function requestPasswordReset(
  email: string,
): Promise<AuthClientResult> {
  return postJson("/api/auth/forgot", { email });
}

export function resetPassword(
  token: string,
  password: string,
): Promise<AuthClientResult> {
  return postJson("/api/auth/reset", { token, password });
}

export function resendVerification(
  email: string,
): Promise<AuthClientResult> {
  return postJson("/api/auth/resend-verification", { email });
}

export function saveOnboardingUsername(input: {
  username: string;
  termsAccepted: boolean;
  plan?: string | null;
}): Promise<AuthClientResult> {
  return postJson("/api/auth/onboarding", input);
}

export type UsernameAvailability =
  | { status: "available" | "taken" | "invalid"; message: string }
  | { status: "error"; message: string };

export async function checkUsername(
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
