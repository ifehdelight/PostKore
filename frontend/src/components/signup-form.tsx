"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AuthErrorBanner,
  AuthField,
  AuthSubmitButton,
  PasswordField,
  authInputClassName,
  validateEmail,
} from "@/components/auth-form";
import { signUp } from "@/lib/auth";

export function SignupForm({ plan }: { plan?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [confirmError, setConfirmError] = useState<string | undefined>(undefined);
  const [termsError, setTermsError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = validateEmail(email);
    const nextPasswordError = !password
      ? "Enter a password."
      : password.length < 8
        ? "Use at least 8 characters."
        : undefined;
    const nextConfirmError = !confirmPassword
      ? "Confirm your password."
      : confirmPassword !== password
        ? "Passwords do not match."
        : undefined;
    const nextTermsError = termsAccepted
      ? undefined
      : "Please agree to the terms and privacy policy to continue.";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);
    setTermsError(nextTermsError);
    setFormError(null);

    const firstInvalidId = nextEmailError
      ? "email"
      : nextPasswordError
        ? "password"
        : nextConfirmError
          ? "confirm-password"
          : nextTermsError
            ? "terms"
            : null;
    if (firstInvalidId) {
      document.getElementById(firstInvalidId)?.focus();
      return;
    }

    setIsSubmitting(true);
    const result = await signUp({
      email: email.trim(),
      password,
      plan,
    });
    setIsSubmitting(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    router.push(plan ? `/verify-email?plan=${plan}` : "/verify-email");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <AuthErrorBanner message={formError} />
      <AuthField id="email" label="Email" error={emailError}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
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
      <PasswordField
        id="password"
        label="Password"
        value={password}
        onChange={(value) => {
          setPassword(value);
          setPasswordError(undefined);
        }}
        autoComplete="new-password"
        placeholder="At least 8 characters"
        error={passwordError}
        hint={passwordError ? undefined : "At least 8 characters."}
      />
      <PasswordField
        id="confirm-password"
        label="Confirm password"
        value={confirmPassword}
        onChange={(value) => {
          setConfirmPassword(value);
          setConfirmError(undefined);
        }}
        autoComplete="new-password"
        placeholder="Repeat your password"
        error={confirmError}
      />
      <div>
        <label
          htmlFor="terms"
          className="flex cursor-pointer items-start gap-2.5 text-sm text-muted-foreground"
        >
          <input
            id="terms"
            name="terms"
            type="checkbox"
            checked={termsAccepted}
            onChange={(event) => {
              setTermsAccepted(event.target.checked);
              setTermsError(undefined);
            }}
            aria-invalid={termsError ? true : undefined}
            aria-describedby={termsError ? "terms-error" : undefined}
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />
          <span>I agree to the Terms of Service and Privacy Policy.</span>
        </label>
        {termsError && (
          <p
            id="terms-error"
            className="mt-1.5 text-sm text-[#B42332] dark:text-[#FFA8B5]"
          >
            {termsError}
          </p>
        )}
      </div>
      <AuthSubmitButton isSubmitting={isSubmitting}>
        {isSubmitting ? "Creating account..." : "Create account"}
      </AuthSubmitButton>
    </form>
  );
}
