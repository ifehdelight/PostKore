import { NextResponse } from "next/server";
import {
  createEmailUser,
  createSession,
  getAppBaseUrl,
  hashPassword,
  issueEmailToken,
  requireEmailVerificationEnabled,
  sendAuthEmail,
  setSessionCookie,
  checkRateLimit,
} from "@/lib/auth";
import {
  validateEmailAddress,
  validatePassword,
  validatePlan,
  validateUsername,
} from "@/lib/auth-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  );
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!checkRateLimit(`signup:${ip}`, 5, 60_000)) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Please wait a minute and try again." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    username?: unknown;
    email?: unknown;
    password?: unknown;
    termsAccepted?: unknown;
    plan?: unknown;
  } | null;
  if (!body) {
    return NextResponse.json(
      { ok: false, message: "Something went wrong. Please try again." },
      { status: 400 },
    );
  }

  const usernameInput = typeof body.username === "string" ? body.username : "";
  const emailInput = typeof body.email === "string" ? body.email : "";
  const passwordInput = typeof body.password === "string" ? body.password : "";

  const usernameValidation = validateUsername(usernameInput);
  const fieldErrors: Record<string, string> = {};
  if (usernameValidation.error) fieldErrors.username = usernameValidation.error;
  const emailError = validateEmailAddress(emailInput);
  if (emailError) fieldErrors.email = emailError;
  const passwordError = validatePassword(passwordInput);
  if (passwordError) fieldErrors.password = passwordError;
  if (body.termsAccepted !== true) {
    fieldErrors.terms = "Please agree to the terms and privacy policy to continue.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please fix the highlighted fields.",
        fieldErrors,
      },
      { status: 400 },
    );
  }

  const email = emailInput.trim().toLowerCase();
  const plan = validatePlan(typeof body.plan === "string" ? body.plan : null);
  const requiresVerification = requireEmailVerificationEnabled();
  const passwordHash = await hashPassword(passwordInput);

  const result = await createEmailUser({
    username: usernameValidation.canonical,
    displayUsername: usernameInput.trim(),
    email,
    passwordHash,
    emailVerified: !requiresVerification,
    plan,
  });
  if ("conflict" in result) {
    return NextResponse.json(
      result.conflict === "email"
        ? {
            ok: false,
            message: "That email is already registered. Log in instead.",
            fieldErrors: { email: "That email is already registered." },
          }
        : {
            ok: false,
            message: "That username is already taken.",
            fieldErrors: { username: "That username is already taken." },
          },
      { status: 409 },
    );
  }

  if (requiresVerification) {
    const raw = await issueEmailToken(result.user.id, "verify");
    if (raw) {
      const baseUrl = getAppBaseUrl(new URL(request.url).origin);
      await sendAuthEmail({
        to: email,
        subject: "Verify your PostKore email",
        text: `Verify your email to finish setting up PostKore: ${baseUrl}/auth/callback/verify?token=${raw}`,
      });
    }
    return NextResponse.json(
      { ok: true, requiresVerification: true },
      { status: 201 },
    );
  }

  const sessionToken = await createSession(result.user.id);
  await setSessionCookie(sessionToken);
  return NextResponse.json(
    { ok: true, requiresVerification: false, username: result.user.username },
    { status: 201 },
  );
}
