import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth-form";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <AuthCard
      title="Log in"
      description="Welcome back to PostKore."
      footer={
        <>
          No account yet?{" "}
          <Link
            href="/signup"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Sign up
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
