import { useSyncExternalStore } from "react";

// Shared PostKore workspace state (posts, notifications, writing voice,
// connections). One store backs every /app/* screen:
// - Signed-in sessions hydrate from and persist to the authenticated API
//   (/api/app/workspace), registered by WorkspaceProvider.
// - Without a session (signup debugging paused), the same store persists
//   to localStorage so the full workflow works across routes and reloads.
// Server rendering always uses EMPTY_WORKSPACE, so hydration never reads
// localStorage or the local clock during the first client paint.

export const PLATFORM_IDS = [
  "x",
  "instagram",
  "linkedin",
  "facebook",
  "threads",
] as const;

export type PlatformId = (typeof PLATFORM_IDS)[number];

export const PLATFORM_LABELS: Record<PlatformId, string> = {
  x: "X",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  facebook: "Facebook Pages",
  threads: "Threads",
};

export const PLATFORM_LIMITS: Record<PlatformId, number> = {
  x: 280,
  instagram: 2200,
  linkedin: 3000,
  facebook: 63230,
  threads: 500,
};

export const SOURCE_IDS = ["github", "gitlab", "google-drive"] as const;
export type SourceId = (typeof SOURCE_IDS)[number];

export type PostStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "scheduled";

export interface WorkspacePost {
  id: string;
  title: string;
  originalText: string;
  sourceText?: string;
  channels: PlatformId[];
  platformVersions: Partial<Record<PlatformId, string>>;
  status: PostStatus;
  scheduledFor: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceNotification {
  id: string;
  title: string;
  body: string;
  href: string;
  read: boolean;
  createdAt: string;
}

export interface WritingVoice {
  tone: string;
  notes: string;
  avoid: string;
}

export type ConnectionMap = Record<PlatformId | SourceId, boolean>;

export interface WorkspaceState {
  posts: WorkspacePost[];
  notifications: WorkspaceNotification[];
  voice: WritingVoice;
  connections: ConnectionMap;
}

export const EMPTY_WORKSPACE: WorkspaceState = {
  posts: [],
  notifications: [],
  voice: { tone: "", notes: "", avoid: "" },
  connections: {
    x: false,
    instagram: false,
    linkedin: false,
    facebook: false,
    threads: false,
    github: false,
    gitlab: false,
    "google-drive": false,
  },
};

const POST_STATUSES: PostStatus[] = [
  "draft",
  "pending_approval",
  "approved",
  "scheduled",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function sanitizeHref(value: unknown): string {
  if (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//")
  ) {
    return value;
  }
  return "/app/library";
}

export function sanitizeWorkspaceState(value: unknown): WorkspaceState {
  if (!isRecord(value)) return structuredClone(EMPTY_WORKSPACE);

  const posts: WorkspacePost[] = [];
  if (Array.isArray(value.posts)) {
    for (const entry of value.posts) {
      if (!isRecord(entry) || typeof entry.id !== "string") continue;
      const channels = Array.isArray(entry.channels)
        ? entry.channels.filter((channel): channel is PlatformId =>
            PLATFORM_IDS.includes(channel as PlatformId),
          )
        : [];
      const platformVersions: Partial<Record<PlatformId, string>> = {};
      if (isRecord(entry.platformVersions)) {
        for (const id of PLATFORM_IDS) {
          const text = entry.platformVersions[id];
          if (typeof text === "string") platformVersions[id] = text;
        }
      }
      const status = POST_STATUSES.includes(entry.status as PostStatus)
        ? (entry.status as PostStatus)
        : "draft";
      posts.push({
        id: entry.id,
        title: typeof entry.title === "string" ? entry.title : "",
        originalText:
          typeof entry.originalText === "string" ? entry.originalText : "",
        sourceText:
          typeof entry.sourceText === "string" ? entry.sourceText : undefined,
        channels,
        platformVersions,
        status,
        scheduledFor:
          typeof entry.scheduledFor === "string" ? entry.scheduledFor : null,
        createdAt:
          typeof entry.createdAt === "string"
            ? entry.createdAt
            : new Date().toISOString(),
        updatedAt:
          typeof entry.updatedAt === "string"
            ? entry.updatedAt
            : new Date().toISOString(),
      });
    }
  }

  const notifications: WorkspaceNotification[] = [];
  if (Array.isArray(value.notifications)) {
    for (const entry of value.notifications) {
      if (!isRecord(entry) || typeof entry.id !== "string") continue;
      notifications.push({
        id: entry.id,
        title: typeof entry.title === "string" ? entry.title : "Update",
        body: typeof entry.body === "string" ? entry.body : "",
        href: sanitizeHref(entry.href),
        read: entry.read === true,
        createdAt:
          typeof entry.createdAt === "string"
            ? entry.createdAt
            : new Date().toISOString(),
      });
    }
  }

  const voice: WritingVoice = {
    tone: "",
    notes: "",
    avoid: "",
  };
  if (isRecord(value.voice)) {
    voice.tone = typeof value.voice.tone === "string" ? value.voice.tone : "";
    voice.notes =
      typeof value.voice.notes === "string" ? value.voice.notes : "";
    voice.avoid =
      typeof value.voice.avoid === "string" ? value.voice.avoid : "";
  }

  const connections = { ...EMPTY_WORKSPACE.connections };
  if (isRecord(value.connections)) {
    for (const key of [...PLATFORM_IDS, ...SOURCE_IDS]) {
      connections[key] = value.connections[key] === true;
    }
  }

  return { posts, notifications, voice, connections };
}

export function createWorkspaceId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function connectedSocialCount(state: WorkspaceState): number {
  return PLATFORM_IDS.filter((id) => state.connections[id]).length;
}

export function localDateKey(iso: string): string {
  const date = new Date(iso);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// --- External store -------------------------------------------------------

const STORAGE_KEY = "postkore-workspace-v1";

let cachedState: WorkspaceState = EMPTY_WORKSPACE;
const listeners = new Set<() => void>();
let remotePersister: ((state: WorkspaceState) => void) | null = null;

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): WorkspaceState {
  return cachedState;
}

function getServerSnapshot(): WorkspaceState {
  return EMPTY_WORKSPACE;
}

export function useWorkspaceState(): WorkspaceState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function loadLocalWorkspace(): WorkspaceState {
  if (typeof window === "undefined") return structuredClone(EMPTY_WORKSPACE);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(EMPTY_WORKSPACE);
    return sanitizeWorkspaceState(JSON.parse(raw) as unknown);
  } catch {
    return structuredClone(EMPTY_WORKSPACE);
  }
}

function saveLocalWorkspace(state: WorkspaceState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private browsing, quota). The in-memory
    // store still serves the current session.
  }
}

/** Replace the cached state without persisting (hydration from server/local). */
export function hydrateWorkspace(state: WorkspaceState) {
  cachedState = sanitizeWorkspaceState(state);
  notify();
}

/** Register (or clear) the authenticated API persister. */
export function setWorkspacePersister(
  persister: ((state: WorkspaceState) => void) | null,
) {
  remotePersister = persister;
}

function persist(state: WorkspaceState) {
  saveLocalWorkspace(state);
  if (remotePersister) remotePersister(state);
}

function mutate(mutator: (state: WorkspaceState) => WorkspaceState) {
  cachedState = mutator(cachedState);
  persist(cachedState);
  notify();
  return cachedState;
}

// --- Actions ---------------------------------------------------------------

export interface PostDraftInput {
  id?: string;
  title: string;
  originalText: string;
  sourceText?: string;
  channels: PlatformId[];
  platformVersions: Partial<Record<PlatformId, string>>;
  status: PostStatus;
}

export function savePost(input: PostDraftInput): WorkspacePost {
  const now = new Date().toISOString();
  let saved: WorkspacePost | null = null;
  mutate((state) => {
    const existing = input.id
      ? state.posts.find((post) => post.id === input.id)
      : undefined;
    saved = {
      id: existing?.id ?? createWorkspaceId(),
      title: input.title,
      originalText: input.originalText,
      sourceText: input.sourceText,
      channels: input.channels,
      platformVersions: input.platformVersions,
      status: input.status,
      scheduledFor: existing?.scheduledFor ?? null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const posts = existing
      ? state.posts.map((post) => (post.id === saved!.id ? saved! : post))
      : [saved, ...state.posts];
    return { ...state, posts };
  });
  return saved!;
}

export function deletePost(id: string) {
  mutate((state) => ({
    ...state,
    posts: state.posts.filter((post) => post.id !== id),
  }));
}

export function setPostStatus(
  id: string,
  status: PostStatus,
  scheduledFor?: string | null,
) {
  const now = new Date().toISOString();
  mutate((state) => ({
    ...state,
    posts: state.posts.map((post) =>
      post.id === id
        ? {
            ...post,
            status,
            scheduledFor:
              scheduledFor !== undefined ? scheduledFor : post.scheduledFor,
            updatedAt: now,
          }
        : post,
    ),
  }));
}

export function addNotification(input: {
  title: string;
  body: string;
  href: string;
}) {
  const notification: WorkspaceNotification = {
    id: createWorkspaceId(),
    title: input.title,
    body: input.body,
    href: sanitizeHref(input.href),
    read: false,
    createdAt: new Date().toISOString(),
  };
  mutate((state) => ({
    ...state,
    notifications: [notification, ...state.notifications].slice(0, 50),
  }));
  return notification;
}

export function markAllNotificationsRead() {
  mutate((state) => ({
    ...state,
    notifications: state.notifications.map((entry) => ({
      ...entry,
      read: true,
    })),
  }));
}

export function markNotificationRead(id: string) {
  mutate((state) => ({
    ...state,
    notifications: state.notifications.map((entry) =>
      entry.id === id ? { ...entry, read: true } : entry,
    ),
  }));
}

export function saveWritingVoice(voice: WritingVoice) {
  mutate((state) => ({ ...state, voice: { ...voice } }));
}

export function resetWritingVoice() {
  mutate((state) => ({
    ...state,
    voice: { tone: "", notes: "", avoid: "" },
  }));
}
