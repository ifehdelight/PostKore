"use client";

import { ArrowRight, Check, CircleAlert } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  AuthErrorBanner,
  AuthSubmitButton,
  PasswordField,
  PasswordRules,
  shakeElement,
} from "@/components/auth-form";
import { resetPassword } from "@/lib/auth-client";
import { AUTH_BACKEND } from "@/lib/integration-flags";
import { validatePassword } from "@/lib/auth-validation";

export function ResetPasswordForm({ token }: { token?: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [confirmError, setConfirmError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  // Supabase recovery links establish a session instead of carrying a
  // token query param; treat that session as the reset credential.
  const effectiveToken =
    AUTH_BACKEND === "supabase" ? "supabase-session" : token;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!effectiveToken) {
      setIsExpired(true);
      return;
    }
    const nextPasswordError = validatePassword(password);
    const nextConfirmError = !confirmPassword
      ? "Confirm your password."
      : confirmPassword !== password
        ? "Passwords do not match."
        : undefined;
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);
    setFormError(null);
    if (nextPasswordError || nextConfirmError) {
      shakeElement(formRef.current);
      document
        .getElementById(nextPasswordError ? "password" : "confirm-password")
        ?.focus();
      return;
    }

    setIsSubmitting(true);
    const result = await resetPassword(effectiveToken ?? "", password);
    setIsSubmitting(false);
    if (!result.ok) {
      if (result.code === "invalid_token") {
        setIsExpired(true);
        return;
      }
      setPasswordError(result.fieldErrors?.password);
      setFormError(result.message);
      return;
    }
    setIsDone(true);
  }

  if (isDone) {
    return (
      <div className="auth-rise-item">
        <span
          aria-hidden="true"
          className="grid size-11 place-items-center rounded-full bg-[#DCFCE7] text-[#166534]"
        >
          <Check className="size-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          Password updated
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Your password has been changed. Log in with your new password.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Log in
        </Link>
      </div>
    );
  }

  if (!effectiveToken || isExpired) {
    return (
      <div className="auth-rise-item">
        <span
          aria-hidden="true"
          className="grid size-11 place-items-center rounded-full bg-[#FEF3F2] text-[#B42332]"
        >
          <CircleAlert className="size-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          Reset password
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This link has expired or is no longer valid.
        </p>
        <Link
          href="/forgot-password"
          className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="auth-rise-item">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Reset password
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Choose a new password for your account.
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
        <div>
          <PasswordField
            id="password"
            label="New password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              setPasswordError(undefined);
            }}
            autoComplete="new-password"
            placeholder="New password"
            error={passwordError}
          />
          <PasswordRules password={password} />
        </div>
        <PasswordField
          id="confirm-password"
          label="Confirm new password"
          value={confirmPassword}
          onChange={(value) => {
            setConfirmPassword(value);
            setConfirmError(undefined);
          }}
          autoComplete="new-password"
          placeholder="Confirm new password"
          error={confirmError}
        />
        <AuthSubmitButton isSubmitting={isSubmitting}>
          {isSubmitting ? (
            "Resetting password..."
          ) : (
            <>
              Reset password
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
