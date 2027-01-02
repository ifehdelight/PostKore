import { AuthShell } from "@/components/auth-form";
import { OnboardingGate } from "@/components/onboarding-gate";
import { validateNextPath, validatePlan } from "@/lib/auth-validation";

export default async function OnboardingUsernamePage({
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

  return (
    <AuthShell>
      <OnboardingGate plan={plan} nextPath={nextPath} />
    </AuthShell>
  );
}
