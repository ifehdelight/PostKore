import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-form";
import { LoginForm } from "@/components/login-form";
import { getOAuthErrorMessage } from "@/lib/auth-errors";
import { validateNextPath, validatePlan } from "@/lib/auth-validation";

export const metadata: Metadata = {
  title: "Log in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : undefined;
  const initialError = getOAuthErrorMessage(errorCode);
  const nextPath = validateNextPath(
    typeof params.next === "string" ? params.next : null,
  );
  const plan = validatePlan(
    typeof params.plan === "string" ? params.plan : null,
  );
  const isVerified = params.verified === "1";

  return (
    <AuthShell>
      {isVerified && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-[#16A34A]/25 bg-[#DCFCE7] px-4 py-3 text-sm text-[#166534] dark:bg-[#123524] dark:text-[#86EFAC]"
        >
          Email verified. Log in to continue.
        </div>
      )}
      <LoginForm nextPath={nextPath} plan={plan} initialError={initialError} />
    </AuthShell>
  );
}
