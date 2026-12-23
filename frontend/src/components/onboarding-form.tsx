"use client";

import { ArrowRight, BadgeCheck } from "lucide-react";
import { useRef, useState } from "react";
import {
  AuthErrorBanner,
  AuthLogoRow,
  AuthSubmitButton,
  UsernameField,
  shakeElement,
} from "@/components/auth-form";
import { saveOnboardingUsername } from "@/lib/auth-client";
import { validateUsername } from "@/lib/auth-validation";

export function OnboardingForm({
  email,
  hasAcceptedTerms,
  plan,
  nextPath,
}: {
  email: string;
  hasAcceptedTerms: boolean;
  plan?: string | null;
  nextPath?: string | null;
}) {
  const [username, setUsername] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [usernameError, setUsernameError] = useState<string | undefined>(undefined);
  const [termsError, setTermsError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const usernameValidation = validateUsername(username);
    const nextUsernameError = usernameValidation.error;
    const nextTermsError =
      !hasAcceptedTerms && !termsAccepted
        ? "Please agree to the terms to continue."
        : undefined;
    setUsernameError(nextUsernameError);
    setTermsError(nextTermsError);
    setFormError(null);
    if (nextUsernameError || nextTermsError) {
      shakeElement(formRef.current);
      document
        .getElementById(nextUsernameError ? "username" : "terms")
        ?.focus();
      return;
    }

    setIsSubmitting(true);
    const result = await saveOnboardingUsername({
      username: username.trim(),
      termsAccepted,
      plan,
    });
    setIsSubmitting(false);
    if (!result.ok) {
      setUsernameError(result.fieldErrors?.username);
      setTermsError(result.fieldErrors?.terms);
      setFormError(result.message);
      return;
    }
    window.location.assign(nextPath ?? "/dashboard");
  }

  return (
    <div>
      <div className="auth-rise-item">
        <AuthLogoRow />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
          Choose your username
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This username is how people will find you on PostKore.
        </p>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
          <BadgeCheck
            aria-hidden="true"
            className="size-4 shrink-0 text-[#16A34A] dark:text-[#4ADE80]"
          />
          <span className="truncate">{email}</span>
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
        <UsernameField
          value={username}
          onChange={(value) => {
            setUsername(value);
            setUsernameError(undefined);
          }}
          error={usernameError}
        />
        {!hasAcceptedTerms && (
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
                className={`mt-0.5 size-4 shrink-0 cursor-pointer rounded-[4px] border border-border accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${termsAccepted ? "auth-check-pop" : ""}`}
              />
              <span>I agree to the Terms of Service and Privacy Policy.</span>
            </label>
            {termsError && (
              <p
                id="terms-error"
                style={{ animationDuration: "180ms" }}
                className="auth-rise-item mt-1.5 text-sm text-[#B42332] dark:text-[#FFA8B5]"
              >
                {termsError}
              </p>
            )}
          </div>
        )}
        <AuthSubmitButton isSubmitting={isSubmitting}>
          {isSubmitting ? (
            "Saving..."
          ) : (
            <>
              Continue
              <ArrowRight
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </>
          )}
        </AuthSubmitButton>
        {plan && (
          <p className="text-center text-xs text-muted-foreground">
            Plan selection is saved for checkout:{" "}
            <span className="font-semibold text-primary">
              {plan.charAt(0).toUpperCase() + plan.slice(1)}
            </span>
          </p>
        )}
      </form>
    </div>
  );
}
