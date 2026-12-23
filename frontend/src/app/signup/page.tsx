import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-form";
import { SignupForm } from "@/components/signup-form";
import { getOAuthErrorMessage } from "@/lib/auth-errors";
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
