import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { generateToken, getGoogleConfig } from "@/lib/auth";
import { validateNextPath, validatePlan } from "@/lib/auth-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OAUTH_COOKIE_MAX_AGE = 600;
const oauthCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: OAUTH_COOKIE_MAX_AGE,
};

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const { searchParams } = new URL(request.url);
  const plan = validatePlan(searchParams.get("plan"));
  const next = validateNextPath(searchParams.get("next"));
  const fromPage =
    searchParams.get("from") === "signup" ? "/signup" : "/login";

  const config = getGoogleConfig(origin);
  if (!config) {
    const errorUrl = new URL(fromPage, request.url);
    errorUrl.searchParams.set("error", "oauth_not_configured");
    if (plan) errorUrl.searchParams.set("plan", plan);
    return NextResponse.redirect(errorUrl);
  }

  const state = generateToken();
  const nonce = generateToken();
  const verifier = generateToken();
  const challenge = createHash("sha256")
    .update(verifier)
    .digest("base64url");

  const cookieStore = await cookies();
  cookieStore.set("postkore_oauth_state", state, oauthCookieOptions);
  cookieStore.set("postkore_oauth_nonce", nonce, oauthCookieOptions);
  cookieStore.set("postkore_oauth_verifier", verifier, oauthCookieOptions);
  cookieStore.set("postkore_oauth_origin", fromPage, oauthCookieOptions);
  if (plan) {
    cookieStore.set("postkore_oauth_plan", plan, oauthCookieOptions);
  }
  if (next) {
    cookieStore.set("postkore_oauth_next", next, oauthCookieOptions);
  }

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", config.clientId);
  authUrl.searchParams.set("redirect_uri", config.redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("nonce", nonce);
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  return NextResponse.redirect(authUrl);
}
