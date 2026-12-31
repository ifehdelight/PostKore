"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  AuthErrorBanner,
  AuthField,
  AuthSubmitButton,
  GoogleButton,
  OrDivider,
  PasswordField,
  authInputClassName,
  shakeElement,
  withAuthParams,
} from "@/components/auth-form";
import { signIn } from "@/lib/auth-client";
import { AUTH_BACKEND } from "@/lib/integration-flags";

export function LoginForm({
  nextPath,
  plan,
  initialError,
}: {
  nextPath?: string | null;
  plan?: string | null;
  initialError?: string | null;
}) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [identifierError, setIdentifierError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(initialError ?? null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextIdentifierError = identifier.trim()
      ? undefined
      : AUTH_BACKEND === "supabase"
        ? "Enter your email."
        : "Enter your email or username.";
    const nextPasswordError = password ? undefined : "Enter your password.";
    setIdentifierError(nextIdentifierError);
    setPasswordError(nextPasswordError);
    setFormError(null);
    if (nextIdentifierError || nextPasswordError) {
      shakeElement(formRef.current);
      document
        .getElementById(nextIdentifierError ? "identifier" : "password")
        ?.focus();
      return;
    }

    setIsSubmitting(true);
    const result = await signIn({
      identifier: identifier.trim(),
      password,
      next: nextPath,
      plan,
    });
    setIsSubmitting(false);
    if (!result.ok) {
      if (result.code === "verify_email" && result.email) {
        window.location.assign(
          `/verify-email?email=${encodeURIComponent(result.email)}`,
        );
        return;
      }
      shakeElement(formRef.current);
      setFormError(result.message);
      return;
    }
    if (!result.username) {
      window.location.assign(
        withAuthParams("/onboarding/username", { plan, next: nextPath }),
      );
      return;
    }
    window.location.assign(result.next ?? nextPath ?? "/dashboard");
  }

  return (
    <div>
      <div className="auth-rise-item">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Log in
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          New to PostKore?{" "}
          <Link
            href={withAuthParams("/signup", { plan, next: nextPath })}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
      <div className="auth-rise-item mt-6" style={{ animationDelay: "40ms" }}>
        <GoogleButton next={nextPath} plan={plan} />
      </div>
      <div className="auth-rise-item my-3.5" style={{ animationDelay: "80ms" }}>
        <OrDivider />
      </div>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="auth-rise-item space-y-4"
        style={{ animationDelay: "120ms" }}
      >
        <AuthErrorBanner message={formError} />
        <AuthField
          id="identifier"
          label={AUTH_BACKEND === "supabase" ? "Email" : "Email or username"}
          error={identifierError}
        >
          <input
            id="identifier"
            name="identifier"
            type={AUTH_BACKEND === "supabase" ? "email" : "text"}
            autoComplete={AUTH_BACKEND === "supabase" ? "email" : "username"}
            spellCheck={false}
            placeholder={AUTH_BACKEND === "supabase" ? "Email" : "Email or username"}
            value={identifier}
            onChange={(event) => {
              setIdentifier(event.target.value);
              setIdentifierError(undefined);
            }}
            aria-invalid={identifierError ? true : undefined}
            aria-describedby={identifierError ? "identifier-error" : undefined}
            className={authInputClassName}
          />
        </AuthField>
        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            setPasswordError(undefined);
          }}
          autoComplete="current-password"
          placeholder="Password"
          error={passwordError}
          labelAccessory={
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          }
        />
        <AuthSubmitButton isSubmitting={isSubmitting}>
          {isSubmitting ? (
            "Logging in..."
          ) : (
            <>
              Log in
              <ArrowRight
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </>
          )}
        </AuthSubmitButton>
      </form>
    </div>
  );
}
