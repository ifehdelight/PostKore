"use client";

import { Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  AuthErrorBanner,
  AuthField,
  AuthLogoRow,
  authInputClassName,
} from "@/components/auth-form";
import { resendVerification } from "@/lib/auth-client";
import { validateEmailAddress } from "@/lib/auth-validation";

export function VerifyEmailForm({
  email: initialEmail,
  errorCode,
}: {
  email?: string;
  errorCode?: string;
}) {
  const [email, setEmail] = useState(initialEmail ?? "");
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = validateEmailAddress(email);
    setEmailError(nextEmailError);
    setFormError(null);
    setSentMessage(null);
    if (nextEmailError) {
      document.getElementById("email")?.focus();
      return;
    }

    setIsSubmitting(true);
    const result = await resendVerification(email.trim());
    setIsSubmitting(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setSentMessage(
      result.message ??
        "If an account exists for that email, a verification link is on its way.",
    );
  }

  return (
    <div>
      <div className="auth-rise-item">
        <AuthLogoRow />
        <span
          aria-hidden="true"
          className="mt-6 grid size-11 place-items-center rounded-full bg-primary/10 text-primary"
        >
          <Mail className="size-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          Check your inbox
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          We sent a verification link to{" "}
          <span className="font-semibold text-foreground">
            {initialEmail ?? "your email address"}
          </span>
          . Open it to finish setting up your account.
        </p>
      </div>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="auth-rise-item mt-6 space-y-4"
        style={{ animationDelay: "80ms" }}
      >
        <AuthErrorBanner
          message={
            formError ??
            (errorCode === "invalid_token"
              ? "This link has expired or is no longer valid."
              : null)
          }
        />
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
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-6 text-sm font-semibold whitespace-nowrap text-foreground transition-colors duration-200 hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#2C2938]"
        >
          {isSubmitting && (
            <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin" />
          )}
          {isSubmitting ? "Sending..." : "Resend verification email"}
        </button>
        {sentMessage && (
          <p
            role="status"
            className="auth-rise-item text-center text-sm text-[#166534] dark:text-[#86EFAC]"
          >
            {sentMessage}
          </p>
        )}
        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Back to Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
