import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-form";
import { SignupForm } from "@/components/signup-form";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  oauth_failed: "Google sign-in did not complete. Please try again.",
  oauth_denied: "Google sign-in was cancelled.",
  oauth_not_configured: "Google sign-in is not available right now.",
  state_mismatch: "Google sign-in could not be verified. Please try again.",
  email_not_verified: "That Google account email is not verified.",
  account_link_required:
    "An account with this email already exists but is not verified. Log in with your password to continue, then verify your email.",
};

function getOAuthErrorMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return OAUTH_ERROR_MESSAGES[code] ?? "Something went wrong. Please try again.";
}
import { validateNextPath, validatePlan } from "@/lib/auth-validation";

export const metadata: Metadata = {
  title: "Sign up",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const plan = validatePlan(
    typeof params.plan === "string" ? params.plan : null,
  );
  const nextPath = validateNextPath(
    typeof params.next === "string" ? params.next : null,
  );
  const initialError = getOAuthErrorMessage(
    typeof params.error === "string" ? params.error : null,
  );

  return (
    <AuthShell>
      <SignupForm plan={plan} nextPath={nextPath} initialError={initialError} />
    </AuthShell>
  );
}
