import { NextResponse } from "next/server";
import {
  checkRateLimit,
  createSession,
  findUserByEmail,
  findUserByUsername,
  requireEmailVerificationEnabled,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { canonicalUsername, validateNextPath } from "@/lib/auth-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  );
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    identifier?: unknown;
    password?: unknown;
    next?: unknown;
  } | null;
  const identifier =
    typeof body?.identifier === "string" ? body.identifier.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!checkRateLimit(`login:${clientIp(request)}:${identifier.toLowerCase()}`, 10, 60_000)) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Please wait a minute and try again." },
      { status: 429 },
    );
  }

  const user = identifier.includes("@")
    ? await findUserByEmail(identifier.toLowerCase())
    : await findUserByUsername(canonicalUsername(identifier));

  if (
    !user ||
    !user.passwordHash ||
    !(await verifyPassword(password, user.passwordHash))
  ) {
    return NextResponse.json(
      { ok: false, message: "Invalid email or username, or password." },
      { status: 401 },
    );
  }

  if (requireEmailVerificationEnabled() && !user.emailVerified) {
    return NextResponse.json(
      {
        ok: false,
        code: "verify_email",
        email: user.email,
        message: "Please verify your email before logging in.",
      },
      { status: 403 },
    );
  }

  const sessionToken = await createSession(user.id);
  await setSessionCookie(sessionToken);
  return NextResponse.json({
    ok: true,
    username: user.username,
    next: validateNextPath(typeof body?.next === "string" ? body.next : null),
  });
}
