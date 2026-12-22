import { NextResponse } from "next/server";
import { checkRateLimit, findUserByUsername } from "@/lib/auth";
import { validateUsername } from "@/lib/auth-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("username") ?? "";

  if (!checkRateLimit(`username:${clientIp(request)}:${raw.toLowerCase()}`, 60, 60_000)) {
    return NextResponse.json(
      { status: "error", message: "Too many checks. Try again soon." },
      { status: 429 },
    );
  }

  const validation = validateUsername(raw);
  if (validation.error) {
    return NextResponse.json({
      status: "invalid",
      message: validation.error,
    });
  }

  const existing = await findUserByUsername(validation.canonical);
  if (existing) {
    return NextResponse.json({
      status: "taken",
      message: "That username is already taken.",
    });
  }
  return NextResponse.json({ status: "available", message: "Available" });
}
