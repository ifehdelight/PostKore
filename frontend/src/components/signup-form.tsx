"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AuthErrorBanner,
  AuthField,
  AuthSubmitButton,
  GoogleButton,
  OrDivider,
  PasswordField,
  PasswordRules,
  UsernameField,
  authInputClassName,
  shakeElement,
  withAuthParams,
} from "@/components/auth-form";
import { signUp } from "@/lib/auth-client";
import {
  validateEmailAddress,
  validatePassword,
  type PlanId,
} from "@/lib/auth-validation";

const planNames: Record<PlanId, string> = {
  starter: "Starter",
  creator: "Creator",
  pro: "Pro",
};

export function SignupForm({
  plan,
  nextPath,
  initialError,
}: {
  plan?: PlanId | null;
  nextPath?: string | null;
  initialError?: string | null;
}) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [usernameError, setUsernameError] = useState<string | undefined>(undefined);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [termsError, setTermsError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(initialError ?? null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = validateEmailAddress(email);
    const nextPasswordError = validatePassword(password);
    const nextTermsError = termsAccepted
      ? undefined
      : "Please agree to the terms to continue.";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setTermsError(nextTermsError);
    setFormError(null);

    const firstInvalidId = usernameError
      ? "username"
      : nextEmailError
        ? "email"
        : nextPasswordError
          ? "password"
          : nextTermsError
            ? "terms"
            : null;
    if (firstInvalidId) {
      shakeElement(formRef.current);
      document.getElementById(firstInvalidId)?.focus();
      return;
    }

    setIsSubmitting(true);
    const result = await signUp({
      username: username.trim(),
      email: email.trim(),
      password,
      plan,
    });
    setIsSubmitting(false);
    if (!result.ok) {
      shakeElement(formRef.current);
      setUsernameError(result.fieldErrors?.username);
      setEmailError(result.fieldErrors?.email);
      setPasswordError(result.fieldErrors?.password);
      setTermsError(result.fieldErrors?.terms);
      setFormError(result.message);
      return;
    }
    if (result.requiresVerification) {
      router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
      return;
    }
    window.location.assign(nextPath ?? "/dashboard");
  }

  return (
    <div>
      {plan && (
        <div className="auth-rise-item mb-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold whitespace-nowrap text-primary">
            Selected plan: {planNames[plan]}
          </span>
          <Link
            href="/#pricing"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Change
          </Link>
        </div>
      )}
      <div className="auth-rise-item" style={{ animationDelay: "40ms" }}>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Create account
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={withAuthParams("/login", { plan, next: nextPath })}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
      <div className="auth-rise-item mt-6" style={{ animationDelay: "80ms" }}>
        <GoogleButton plan={plan} next={nextPath} from="signup" />
      </div>
      <div className="auth-rise-item my-3.5" style={{ animationDelay: "120ms" }}>
        <OrDivider />
      </div>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="auth-rise-item space-y-3"
        style={{ animationDelay: "160ms" }}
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
        <AuthField id="email" label="Email" error={emailError}>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="Email address"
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
        <div>
          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              setPasswordError(undefined);
            }}
            autoComplete="new-password"
            placeholder="Create a password"
            error={passwordError}
          />
          <PasswordRules password={password} />
        </div>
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
            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {termsError && (
            <p
              id="terms-error"
              style={{ animationDuration: "180ms" }}
              className="auth-rise-item mt-1.5 text-sm text-[#B42332]"
            >
              {termsError}
            </p>
          )}
        </div>
        <AuthSubmitButton isSubmitting={isSubmitting}>
          {isSubmitting ? (
            "Creating account..."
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
      </form>
      {/* TEMP: remove temporary homepage preview link once live signup is fixed */}
      <div className="mt-5 text-center">
        <Link
          href="/app/home"
          className="group inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
        >
          Preview homepage
          <ArrowRight
            aria-hidden="true"
            className="size-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </div>
  );
}
