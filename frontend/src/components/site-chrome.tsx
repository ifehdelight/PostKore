"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthHeader } from "@/components/auth-header";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { validateNextPath, validatePlan } from "@/lib/auth-validation";

const AUTH_ROUTES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/auth/callback",
];

type ChromeUser = { username: string | null; email: string } | null;

// The root layout chooses chrome on the server for the first paint, but
// soft (client-side) navigations do not re-render it. This wrapper keeps
// that server choice and then follows usePathname, so moving between the
// marketing site, auth pages, and the /app workspace swaps headers and
// footers immediately instead of stacking one shell over another.
export function SiteChrome({
  initialPathname,
  initialSwitchHref,
  user,
  children,
}: {
  initialPathname: string;
  initialSwitchHref: string;
  user: ChromeUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? initialPathname;
  const [switchHref, setSwitchHref] = useState(initialSwitchHref);

  const isAuthRoute =
    AUTH_ROUTES.includes(pathname) || pathname.startsWith("/onboarding/");
  const isAppRoute = pathname.startsWith("/app");

  const switchLabel =
    pathname === "/signup"
      ? "Log in"
      : pathname === "/login"
        ? "Sign up"
        : "Back to site";

  useEffect(() => {
    // Preserve validated plan/next on the auth switch pill through soft
    // navigations, mirroring the server computation in the root layout.
    const params = new URLSearchParams(window.location.search);
    const plan = validatePlan(params.get("plan"));
    const next = validateNextPath(params.get("next"));
    const query = new URLSearchParams();
    if (plan) query.set("plan", plan);
    if (next) query.set("next", next);
    const queryString = query.toString();
    const base =
      pathname === "/signup"
        ? "/login"
        : pathname === "/login"
          ? "/signup"
          : "/";
    setSwitchHref(queryString ? `${base}?${queryString}` : base);
  }, [pathname]);

  return (
    <>
      {isAppRoute ? null : isAuthRoute ? (
        <AuthHeader switchLabel={switchLabel} switchHref={switchHref} />
      ) : (
        <SiteHeader user={user} />
      )}
      {children}
      {!isAuthRoute && !isAppRoute && <SiteFooter />}
    </>
  );
}
