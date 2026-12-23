export const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  oauth_failed: "Google sign-in did not complete. Please try again.",
  oauth_denied: "Google sign-in was cancelled.",
  oauth_not_configured: "Google sign-in is not available right now.",
  state_mismatch: "Google sign-in could not be verified. Please try again.",
  email_not_verified: "That Google account email is not verified.",
  account_link_required:
    "An account with this email already exists but is not verified. Log in with your password to continue, then verify your email.",
};

export function getOAuthErrorMessage(
  code: string | null | undefined,
): string | null {
  if (!code) return null;
  return OAUTH_ERROR_MESSAGES[code] ?? "Something went wrong. Please try again.";
}
