"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  AuthErrorBanner,
  AuthField,
  AuthLogoRow,
  AuthSubmitButton,
  authInputClassName,
  shakeElement,
} from "@/components/auth-form";
import { requestPasswordReset } from "@/lib/auth-client";
import { validateEmailAddress } from "@/lib/auth-validation";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = validateEmailAddress(email);
    setEmailError(nextEmailError);
    setFormError(null);
    if (nextEmailError) {
      shakeElement(formRef.current);
      document.getElementById("email")?.focus();
      return;
    }

    setIsSubmitting(true);
    const result = await requestPasswordReset(email.trim());
    setIsSubmitting(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setIsSent(true);
  }

  if (isSent) {
    return (
      <div className="auth-rise-item">
        <AuthLogoRow />
        <span
          aria-hidden="true"
          className="mt-6 grid size-11 place-items-center rounded-full bg-[#DCFCE7] text-[#166534] dark:bg-[#123524] dark:text-[#86EFAC]"
        >
          <Check className="size-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          Check your inbox
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          If an account exists for that email, we sent a password reset link.
          Open it to choose a new password.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-sm font-semibold transition-colors hover:border-primary/50"
        >
          Back to Log in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="auth-rise-item">
        <AuthLogoRow />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
          Forgot password?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Enter your email and we will send you a reset link.
        </p>
      </div>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="auth-rise-item mt-6 space-y-4"
        style={{ animationDelay: "80ms" }}
      >
        <AuthErrorBanner message={formError} />
        <AuthField id="email" label="Email" error={emailError}>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setEmailError(undefined);
            }}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "email-error" : undefined}
            className={authInputClassName}
          />
        </AuthField>
        <AuthSubmitButton isSubmitting={isSubmitting}>
          {isSubmitting ? (
            "Sending link..."
          ) : (
            <>
              Send reset link
              <ArrowRight
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </>
          )}
        </AuthSubmitButton>
        <p className="text-center text-sm text-muted-foreground">
          Remembered it?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
