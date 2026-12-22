import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getCurrentUser,
  updateUsername,
} from "@/lib/auth";
import { validatePlan, validateUsername } from "@/lib/auth-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  );
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, code: "unauthorized", message: "Please log in to continue." },
      { status: 401 },
    );
  }

  if (!checkRateLimit(`onboarding:${user.id}`, 10, 60_000)) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Please wait a minute and try again." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    username?: unknown;
    termsAccepted?: unknown;
    plan?: unknown;
  } | null;
  const usernameInput =
    typeof body?.username === "string" ? body.username : "";
  const validation = validateUsername(usernameInput);
  const fieldErrors: Record<string, string> = {};
  if (validation.error) fieldErrors.username = validation.error;
  if (!user.termsAcceptedAt && body?.termsAccepted !== true) {
    fieldErrors.terms =
      "Please agree to the terms and privacy policy to continue.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { ok: false, message: "Please fix the highlighted fields.", fieldErrors },
      { status: 400 },
    );
  }

  const result = await updateUsername(
    user.id,
    validation.canonical,
    usernameInput.trim(),
    body?.termsAccepted === true,
    validatePlan(typeof body?.plan === "string" ? body.plan : null),
  );
  if (!result.ok) {
    return NextResponse.json(
      result.conflict
        ? {
            ok: false,
            message: "That username is already taken.",
            fieldErrors: { username: "That username is already taken." },
          }
        : { ok: false, message: "Something went wrong. Please try again." },
      { status: result.conflict ? 409 : 400 },
    );
  }

  return NextResponse.json({ ok: true, username: validation.canonical });
}
