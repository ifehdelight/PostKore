import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-form";
import { VerifyEmailForm } from "@/components/verify-email-form";

export const metadata: Metadata = {
  title: "Verify email",
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email : undefined;
  const errorCode =
    typeof params.error === "string" ? params.error : undefined;

  return (
    <AuthShell>
      <VerifyEmailForm email={email} errorCode={errorCode} />
    </AuthShell>
  );
}
