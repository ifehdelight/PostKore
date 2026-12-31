"use client";

import { useEffect } from "react";
import { OnboardingForm } from "@/components/onboarding-form";
import { useSupabaseSessionUser } from "@/lib/supabase/session";

/**
 * Supabase-mode onboarding entry: requires a session, skips the form when
 * a username already exists, and feeds the session email/terms state into
 * the shared OnboardingForm.
 */
export function OnboardingGate({
  plan,
  nextPath,
}: {
  plan?: string | null;
  nextPath?: string | null;
}) {
  const { user, loading } = useSupabaseSessionUser();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const next = plan
        ? `/onboarding/username?plan=${plan}`
        : "/onboarding/username";
      window.location.assign(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    if (user.username) {
      window.location.assign(nextPath ?? "/dashboard");
    }
  }, [loading, user, plan, nextPath]);

  if (loading || !user || user.username) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Loading...
      </p>
    );
  }

  return (
    <OnboardingForm
      email={user.email}
      hasAcceptedTerms={user.termsAccepted}
      plan={plan}
      nextPath={nextPath}
    />
  );
}
