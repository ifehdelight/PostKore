import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  createSession,
  exchangeGoogleCode,
  getGoogleConfig,
  timingSafeStringEqual,
  upsertGoogleUser,
  verifyGoogleIdToken,
} from "@/lib/auth";
import { validateNextPath, validatePlan } from "@/lib/auth-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OAUTH_COOKIE_NAMES = [
  "postkore_oauth_state",
  "postkore_oauth_nonce",
  "postkore_oauth_verifier",
  "postkore_oauth_plan",
  "postkore_oauth_next",
  "postkore_oauth_origin",
] as const;

function clearOAuthCookies(response: NextResponse) {
  for (const name of OAUTH_COOKIE_NAMES) {
    response.cookies.set(name, "", { path: "/", maxAge: 0 });
  }
}

function redirectTo(
  request: Request,
  path: string,
): NextResponse {
  const response = NextResponse.redirect(new URL(path, request.url));
  clearOAuthCookies(response);
  return response;
}

export async function GET(request: NextRequest) {
  const origin = new URL(request.url).origin;
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const providerError = searchParams.get("error");

  const cookieState = request.cookies.get("postkore_oauth_state")?.value;
  const cookieNonce = request.cookies.get("postkore_oauth_nonce")?.value;
  const cookieVerifier = request.cookies.get("postkore_oauth_verifier")?.value;
  const cookiePlan = request.cookies.get("postkore_oauth_plan")?.value;
  const cookieNext = request.cookies.get("postkore_oauth_next")?.value;
  const cookieOrigin = request.cookies.get("postkore_oauth_origin")?.value;
  const plan = validatePlan(cookiePlan);
  const originPath = cookieOrigin === "/signup" ? "/signup" : "/login";
  const planSuffix = plan ? `&plan=${plan}` : "";

  if (providerError) {
    return redirectTo(
      request,
      `${originPath}?error=${providerError === "access_denied" ? "oauth_denied" : "oauth_failed"}${planSuffix}`,
    );
  }
  if (!code || !state || !cookieState || !timingSafeStringEqual(state, cookieState)) {
    return redirectTo(request, `${originPath}?error=state_mismatch${planSuffix}`);
  }

  const config = getGoogleConfig(origin);
  if (!config || !cookieVerifier || !cookieNonce) {
    return redirectTo(request, `${originPath}?error=oauth_not_configured${planSuffix}`);
  }

  const idToken = await exchangeGoogleCode({
    code,
    codeVerifier: cookieVerifier,
    redirectUri: config.redirectUri,
  });
  if (!idToken) {
    return redirectTo(request, `${originPath}?error=oauth_failed${planSuffix}`);
  }

  let claims;
  try {
    claims = await verifyGoogleIdToken(idToken, cookieNonce, config.clientId);
  } catch {
    return redirectTo(request, `${originPath}?error=oauth_failed${planSuffix}`);
  }

  if (!claims.email_verified) {
    return redirectTo(request, `${originPath}?error=email_not_verified${planSuffix}`);
  }

  const result = await upsertGoogleUser({
    subject: claims.sub,
    email: claims.email,
    plan,
  });
  if ("error" in result) {
    return redirectTo(request, `${originPath}?error=account_link_required${planSuffix}`);
  }

  const sessionToken = await createSession(result.user.id);
  const nextPath = validateNextPath(cookieNext);
  const target = result.user.username
    ? (nextPath ?? "/dashboard")
    : `/onboarding/username${plan ? `?plan=${plan}` : ""}`;
  const response = redirectTo(request, target);
  response.cookies.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
