import { NextResponse } from "next/server";
import {
  checkRateLimit,
  consumeResetToken,
  hashPassword,
} from "@/lib/auth";
import { validatePassword } from "@/lib/auth-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  );
}

export async function POST(request: Request) {
  if (!checkRateLimit(`reset:${clientIp(request)}`, 10, 60_000)) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Please wait a minute and try again." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    token?: unknown;
    password?: unknown;
  } | null;
  const token = typeof body?.token === "string" ? body.token : "";
  const password = typeof body?.password === "string" ? body.password : "";

  const passwordError = validatePassword(password);
  if (passwordError) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please fix the highlighted fields.",
        fieldErrors: { password: passwordError },
      },
      { status: 400 },
    );
  }

  if (!token) {
    return NextResponse.json(
      {
        ok: false,
        code: "invalid_token",
        message: "This link has expired or is no longer valid.",
      },
      { status: 400 },
    );
  }

  const newPasswordHash = await hashPassword(password);
  const consumed = await consumeResetToken(token, newPasswordHash);
  if (!consumed) {
    return NextResponse.json(
      {
        ok: false,
        code: "invalid_token",
        message: "This link has expired or is no longer valid.",
      },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true });
}
