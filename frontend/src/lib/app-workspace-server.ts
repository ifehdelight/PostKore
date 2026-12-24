import { promises as fs } from "node:fs";
import path from "node:path";
import {
  EMPTY_WORKSPACE,
  sanitizeWorkspaceState,
  type WorkspaceState,
} from "@/lib/workspace";

interface WorkspaceDb {
  workspaces: Record<string, WorkspaceState>;
}

function workspaceFilePath(): string {
  return path.resolve(
    process.cwd(),
    process.env.WORKSPACE_DATA_FILE ?? ".app-data/workspace.json",
  );
}

async function readDb(): Promise<WorkspaceDb> {
  try {
    const raw = await fs.readFile(workspaceFilePath(), "utf-8");
    const parsed = JSON.parse(raw) as Partial<WorkspaceDb>;
    if (parsed && typeof parsed === "object" && parsed.workspaces) {
      return { workspaces: parsed.workspaces };
    }
  } catch {
    // Missing or unreadable file starts as an empty database.
  }
  return { workspaces: {} };
}

export async function readWorkspaceForUser(
  userId: string,
): Promise<WorkspaceState> {
  const db = await readDb();
  const stored = db.workspaces[userId];
  return stored
    ? sanitizeWorkspaceState(stored)
    : structuredClone(EMPTY_WORKSPACE);
}

export async function writeWorkspaceForUser(
  userId: string,
  state: WorkspaceState,
): Promise<WorkspaceState> {
  const db = await readDb();
  const sanitized = sanitizeWorkspaceState(state);
  db.workspaces[userId] = sanitized;
  const file = workspaceFilePath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(db, null, 2), "utf-8");
  return sanitized;
}
