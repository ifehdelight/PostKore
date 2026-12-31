"use client";

import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { checkUsername, signInWithGoogle } from "@/lib/auth-client";
import { AUTH_BACKEND } from "@/lib/integration-flags";
import {
  passwordChecks,
  validateUsername,
} from "@/lib/auth-validation";

export const authInputClassName =
  "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-base transition-colors outline-none placeholder:text-muted-foreground/60 focus:border-primary/60 aria-[invalid=true]:border-[#B42332]";

const diamondTextureClass =
  "[background-image:repeating-linear-gradient(45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px)]";

const showcaseChips = [
  { text: "Draft in your voice", floatClass: "auth-float-1", offsetClass: "" },
  { text: "Nothing publishes without approval", floatClass: "auth-float-2", offsetClass: "ml-8" },
  { text: "Original drafts stay intact", floatClass: "auth-float-3", offsetClass: "ml-16" },
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex-1 overflow-x-clip">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="auth-rise mx-auto grid overflow-hidden rounded-3xl border border-black/5 bg-surface shadow-none lg:grid-cols-2">
          <div className="relative px-5 pt-5 pb-6 sm:p-8 lg:p-10">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 h-28 [mask-image:linear-gradient(to_bottom,black,transparent)] lg:hidden ${diamondTextureClass}`}
            />
            <div className="relative z-[1] mx-auto w-full max-w-md">
              {children}
            </div>
          </div>
          <div className="relative hidden overflow-hidden bg-surface-accent lg:flex lg:flex-col lg:justify-between lg:p-10">
            <div
              aria-hidden="true"
              className={`auth-grid-drift pointer-events-none absolute inset-0 ${diamondTextureClass}`}
            />
            <div className="relative z-[1] flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="auth-logo-arrive block size-9 shrink-0 overflow-hidden rounded-[24%] shadow-sm"
              >
                <Image
                  src="/brand/app-icons/icon-192.png"
                  alt=""
                  width={36}
                  height={36}
                  className="size-full object-cover"
                />
              </span>
              <p className="text-sm font-semibold">Calm publishing, on your terms.</p>
            </div>
            <div className="relative z-[1] mt-16 flex flex-col items-start gap-3">
              {showcaseChips.map((chip) => (
                <p
                  key={chip.text}
                  className={`${chip.floatClass} ${chip.offsetClass} w-fit rounded-2xl border border-black/5 bg-white px-4 py-3 text-sm font-medium shadow-none`}
                >
                  {chip.text}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function AuthField({
  id,
  label,
  error,
  hint,
  labelAccessory,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelAccessory?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-end gap-3">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        {labelAccessory}
      </div>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          style={{ animationDuration: "180ms" }}
          className="auth-rise-item mt-1.5 text-sm text-[#B42332]"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  error,
  hint,
  labelAccessory,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  error?: string;
  hint?: string;
  labelAccessory?: ReactNode;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <AuthField id={id} label={label} error={error} hint={hint} labelAccessory={labelAccessory}>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={isVisible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${authInputClassName} pr-11`}
        />
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-pressed={isVisible}
          className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
        >
          <motion.span
            key={String(isVisible)}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.14 }}
            className="grid place-items-center"
          >
            {isVisible ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </motion.span>
        </button>
      </div>
    </AuthField>
  );
}

export function PasswordRules({ password }: { password: string }) {
  const checks = passwordChecks(password);
  const metCount = checks.filter((check) => check.met).length;
  const allMet = metCount === checks.length;

  return (
    <div className="mt-2">
      <div aria-hidden="true" className="grid grid-cols-3 gap-1.5">
        {checks.map((check) => (
          <span
            key={check.id}
            className="auth-meter-segment h-1 w-full overflow-hidden rounded-full bg-black/[0.08]"
          >
            <span
              className={`block h-full w-full origin-left rounded-full transition-transform duration-[220ms] ${
                check.met
                  ? allMet
                    ? "bg-[#16A34A]"
                    : "bg-primary"
                  : "bg-transparent"
              }`}
              style={{ transform: `scaleX(${check.met ? 1 : 0})` }}
            />
          </span>
        ))}
      </div>
      <ul className="mt-2.5 space-y-1.5">
        {checks.map((check) => (
          <li
            key={check.id}
            data-met={check.met}
            className={`flex items-center gap-2 text-[13px] transition-colors duration-200 ${
              check.met
                ? "text-[#16A34A]"
                : "text-muted-foreground"
            }`}
          >
            <span
              key={String(check.met)}
              className="auth-check-pop grid size-4 shrink-0 place-items-center"
            >
              <Check aria-hidden="true" className="size-3.5" />
            </span>
            {check.label}
          </li>
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        Password strength: {metCount} of 3 requirements met
      </p>
    </div>
  );
}

type UsernameStatus =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "available" | "taken" | "invalid" | "error"; message: string };

function useUsernameAvailability(value: string): UsernameStatus {
  const [status, setStatus] = useState<UsernameStatus>({ kind: "idle" });

  useEffect(() => {
    if (!value.trim()) {
      setStatus({ kind: "idle" });
      return;
    }
    const validation = validateUsername(value);
    if (validation.error) {
      setStatus({ kind: "invalid", message: validation.error });
      return;
    }
    setStatus({ kind: "checking" });
    const controller = new AbortController();
    const timer = setTimeout(() => {
      checkUsername(validation.canonical, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        setStatus(
          result.status === "error"
            ? { kind: "invalid", message: result.message }
            : { kind: result.status, message: result.message },
        );
      });
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  return status;
}

export function UsernameField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const status = useUsernameAvailability(value);
  const [isFocused, setIsFocused] = useState(false);
  const isInvalid =
    Boolean(error) ||
    status.kind === "taken" ||
    status.kind === "invalid";
  const showStatus = Boolean(error) || status.kind !== "idle" || isFocused;

  return (
    <AuthField id="username" label="Username">
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground select-none"
        >
          @
        </span>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          spellCheck={false}
          placeholder="Username"
          value={value}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={isInvalid || undefined}
          aria-describedby="username-status"
          className={`${authInputClassName} pl-8`}
        />
      </div>
      <div
        id="username-status"
        aria-live="polite"
        className={`mt-1.5 flex min-h-[20px] items-center ${showStatus ? "" : "hidden"}`}
      >
        {error ? (
          <p className="text-sm text-[#B42332]">{error}</p>
        ) : status.kind === "idle" ? (
          isFocused ? (
            <p className="text-xs text-muted-foreground">
              3 to 20 characters: letters, numbers, and underscores
            </p>
          ) : null
        ) : status.kind === "checking" ? (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="inline-flex h-5 items-center rounded-full bg-surface-muted px-2 text-[11px] font-medium text-muted-foreground"
          >
            Checking...
          </motion.span>
        ) : status.kind === "available" ? (
          <motion.span
            key={status.message}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="inline-flex h-5 items-center rounded-full bg-[#DCFCE7] px-2 text-[11px] font-semibold text-[#166534]"
          >
            {status.message}
          </motion.span>
        ) : status.kind === "taken" ? (
          <motion.span
            key={status.message}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="inline-flex h-5 items-center rounded-full bg-[#FEF3F2] px-2 text-[11px] font-semibold text-[#B42332]"
          >
            {status.message}
          </motion.span>
        ) : (
          <motion.p
            key={status.message}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="text-xs leading-[20px] text-[#B42332]"
          >
            {status.message}
          </motion.p>
        )}
      </div>
    </AuthField>
  );
}

function GoogleGlyph() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="size-5 shrink-0">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function withAuthParams(
  path: string,
  params: { plan?: string | null; next?: string | null },
): string {
  const query = new URLSearchParams();
  if (params.plan) query.set("plan", params.plan);
  if (params.next) query.set("next", params.next);
  const search = query.toString();
  return search ? `${path}?${search}` : path;
}

export function GoogleButton({
  next,
  plan,
  from = "login",
}: {
  next?: string | null;
  plan?: string | null;
  from?: "login" | "signup";
}) {
  const [error, setError] = useState<string | null>(null);
  if (AUTH_BACKEND === "supabase") {
    return (
      <div>
        <button
          type="button"
          onClick={async () => {
            setError(null);
            const result = await signInWithGoogle({ next, plan, from });
            if (!result.ok) setError(result.message);
          }}
          className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-black/10 bg-white text-sm font-semibold whitespace-nowrap text-foreground transition-[border-color,transform] duration-150 hover:border-primary/50 active:scale-[0.985]"
        >
          <GoogleGlyph />
          Continue with Google
        </button>
        <AuthErrorBanner message={error} />
      </div>
    );
  }
  const params = new URLSearchParams();
  if (plan) params.set("plan", plan);
  if (next) params.set("next", next);
  params.set("from", from);
  const href = `/api/auth/google/start?${params.toString()}`;
  return (
    <a
      href={href}
      className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-black/10 bg-white text-sm font-semibold whitespace-nowrap text-foreground transition-[border-color,transform] duration-150 hover:border-primary/50 active:scale-[0.985]"
    >
      <GoogleGlyph />
      Continue with Google
    </a>
  );
}

export function OrDivider() {
  return (
    <div aria-hidden="true" className="flex items-center gap-3">
      <span className="h-px flex-1 bg-border" />
      <span className="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground">
        OR
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function AuthErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      style={{ animationDuration: "180ms" }}
      className="auth-rise-item rounded-xl border border-[#B42332]/25 bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42332]"
    >
      {message}
    </div>
  );
}

export function AuthSubmitButton({
  children,
  isSubmitting,
}: {
  children: ReactNode;
  isSubmitting: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-sm transition-[background-color,opacity,transform] duration-150 hover:bg-primary-hover active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isSubmitting && (
        <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin" />
      )}
      {children}
    </button>
  );
}

export function shakeElement(element: HTMLElement | null) {
  if (!element) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-4px)" },
      { transform: "translateX(4px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 260, easing: "ease" },
  );
}
