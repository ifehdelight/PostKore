import { NextResponse } from "next/server";
import {
  readWorkspaceForUser,
  writeWorkspaceForUser,
} from "@/lib/app-workspace-server";
import { getCurrentUser } from "@/lib/auth";
import {
  sanitizeWorkspaceState,
  type WorkspaceState,
} from "@/lib/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, message: "Please log in to use your workspace." },
      { status: 401 },
    );
  }
  const state = await readWorkspaceForUser(user.id);
  return NextResponse.json({ ok: true, state });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, message: "Please log in to use your workspace." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Workspace data was not readable." },
      { status: 400 },
    );
  }

  const incoming = (
    body && typeof body === "object" && "state" in body
      ? (body as { state: unknown }).state
      : body
  ) as WorkspaceState;
  const saved = await writeWorkspaceForUser(
    user.id,
    sanitizeWorkspaceState(incoming),
  );
  return NextResponse.json({ ok: true, state: saved });
}
