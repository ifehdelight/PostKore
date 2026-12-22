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

  if (
    !checkRateLimit(`resend-verification:${clientIp(request)}:${email}`, 3, 60_000)
  ) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Please wait a minute and try again." },
      { status: 429 },
    );
  }

  if (email) {
    const user = await findUserByEmail(email);
    if (user && !user.emailVerified) {
      const raw = await issueEmailToken(user.id, "verify");
      if (raw) {
        const baseUrl = getAppBaseUrl(new URL(request.url).origin);
        await sendAuthEmail({
          to: email,
          subject: "Verify your PostKore email",
          text: `Verify your email: ${baseUrl}/auth/callback/verify?token=${raw}`,
        });
      }
    }
  }

  return NextResponse.json({
    ok: true,
    message: "If an account exists for that email, a verification link is on its way.",
  });
}
