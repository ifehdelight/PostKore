"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { ReactNode } from "react";

export const authInputClassName =
  "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm transition-colors outline-none placeholder:text-muted-foreground/60 focus:border-primary/60 aria-[invalid=true]:border-[#B42332] dark:aria-[invalid=true]:border-[#FFA8B5]";

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
        <div className="rounded-3xl border border-black/5 bg-surface p-6 shadow-none dark:border-white/10 sm:p-8">
          <span
            aria-hidden="true"
            className="mx-auto block size-11 shrink-0 overflow-hidden rounded-[24%] shadow-sm"
          >
            <Image
              src="/brand/app-icons/icon-192.png"
              alt=""
              width={44}
              height={44}
              className="size-full object-cover"
            />
          </span>
          <h1 className="mt-4 text-center text-2xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-center text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
          <div className="mt-6">{children}</div>
          {footer && (
            <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
          )}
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
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-sm text-[#B42332] dark:text-[#FFA8B5]"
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
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  error?: string;
  hint?: string;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <AuthField id={id} label={label} error={error} hint={hint}>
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
          {isVisible ? (
            <EyeOff aria-hidden="true" className="size-4" />
          ) : (
            <Eye aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>
    </AuthField>
  );
}

export function AuthErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#B42332]/25 bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42332] dark:border-[#FFA8B5]/25 dark:bg-[#3A1E22] dark:text-[#FFA8B5]"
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
      className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-sm transition-[background-color,opacity] duration-200 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isSubmitting && (
        <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin" />
      )}
      {children}
    </button>
  );
}

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Enter your email.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Enter a valid email address.";
  }
  return undefined;
}
