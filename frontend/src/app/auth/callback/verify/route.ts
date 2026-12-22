import { NextResponse } from "next/server";
import { consumeVerifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") ?? "";
  const verified = token ? await consumeVerifyToken(token) : false;
  return NextResponse.redirect(
    new URL(
      verified ? "/login?verified=1" : "/verify-email?error=invalid_token",
      request.url,
    ),
  );
}
