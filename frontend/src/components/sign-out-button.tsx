"use client";

import type { ReactNode } from "react";
import { AUTH_BACKEND } from "@/lib/integration-flags";
import { signOutUser } from "@/lib/auth-client";

/**
 * Shared log-out control. Legacy mode posts to the Next.js logout route;
 * Supabase mode signs out via supabase-js and returns to /login.
 */
export function SignOutButton({
  className,
  formClassName,
  children,
}: {
  className?: string;
  formClassName?: string;
  children: ReactNode;
}) {
  if (AUTH_BACKEND === "supabase") {
    return (
      <button
        type="button"
        className={[formClassName, className].filter(Boolean).join(" ")}
        onClick={async () => {
          await signOutUser();
          window.location.assign("/login");
        }}
      >
        {children}
      </button>
    );
  }
  return (
    <form action="/api/auth/logout" method="post" className={formClassName}>
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}
