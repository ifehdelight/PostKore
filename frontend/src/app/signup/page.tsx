import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-form";
import { SignupForm } from "@/components/signup-form";
import { validatePlan } from "@/lib/auth-validation";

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

  return (
    <AuthShell>
      <SignupForm plan={plan} />
    </AuthShell>
  );
}
