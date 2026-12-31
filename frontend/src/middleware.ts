import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Keep in sync with SESSION_COOKIE in src/lib/auth.ts (middleware cannot
// import the Node-only auth module on the Edge runtime).
const SESSION_COOKIE = "postkore_session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected =
    pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding/");

  // Supabase sessions live in the browser client, not an HttpOnly cookie,
  // so in Supabase mode route gating happens client-side (onboarding
  // gate, dashboard redirect, app AuthGate) instead of here.
  const useLegacySessionGuard =
    process.env.NEXT_PUBLIC_AUTH_BACKEND !== "supabase";

  if (useLegacySessionGuard && isProtected && !request.cookies.has(SESSION_COOKIE)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set("x-search", request.nextUrl.search);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
