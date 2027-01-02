"use client";

import type { ReactNode } from "react";
import { signOutUser } from "@/lib/auth-client";

/** Shared log-out control: signs out via supabase-js and returns to /login. */
export function SignOutButton({
  className,
  formClassName,
  children,
}: {
  className?: string;
  formClassName?: string;
  children: ReactNode;
}) {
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
