import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-form";
import { OnboardingForm } from "@/components/onboarding-form";
import { OnboardingGate } from "@/components/onboarding-gate";
import { getCurrentUser } from "@/lib/auth";
import { AUTH_BACKEND } from "@/lib/integration-flags";
import { validateNextPath, validatePlan } from "@/lib/auth-validation";

export default async function OnboardingUsernamePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const plan = validatePlan(
    typeof params.plan === "string" ? params.plan : null,
  );
  const nextPath = validateNextPath(
    typeof params.next === "string" ? params.next : null,
  );

  if (AUTH_BACKEND === "supabase") {
    return (
      <AuthShell>
        <OnboardingGate plan={plan} nextPath={nextPath} />
      </AuthShell>
    );
  }

  if (!user) {
    const next = plan
      ? `/onboarding/username?plan=${plan}`
      : "/onboarding/username";
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  if (user.username) {
    redirect(nextPath ?? "/dashboard");
  }

  return (
    <AuthShell>
      <OnboardingForm
        email={user.email}
        hasAcceptedTerms={Boolean(user.termsAcceptedAt)}
        plan={plan}
        nextPath={nextPath}
      />
    </AuthShell>
  );
}
