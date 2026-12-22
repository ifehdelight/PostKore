import { NextResponse } from "next/server";
import {
  checkRateLimit,
  findUserByEmail,
  getAppBaseUrl,
  issueEmailToken,
  sendAuthEmail,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  );
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
  } | null;
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!checkRateLimit(`forgot:${clientIp(request)}:${email}`, 3, 60_000)) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Please wait a minute and try again." },
      { status: 429 },
    );
  }

  const generic = {
    ok: true,
    message: "If an account exists for that email, we sent a password reset link.",
  };

  if (email) {
    const user = await findUserByEmail(email);
    if (user) {
      const raw = await issueEmailToken(user.id, "reset");
      if (raw) {
        const baseUrl = getAppBaseUrl(new URL(request.url).origin);
        await sendAuthEmail({
          to: email,
          subject: "Reset your PostKore password",
          text: `Reset your password: ${baseUrl}/reset-password?token=${raw}`,
        });
      }
    }
  }

  return NextResponse.json(generic);
}
