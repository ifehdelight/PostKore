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

// Platform character limits live in this single map. The project docs do
// not specify final numbers yet and no shared backend validation registry
// exists, so treat these as provisional UI guidance only.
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

export type PostWorkflow =
  | "create_for_me"
  | "help_me_write"
  | "work_with_ideas";

// Approval is per platform version (docs/05 §8.2): a version counts as
// approved only while its snapshot still matches its current text.
export interface PlatformVersion {
  text: string;
  updatedAt: string;
  approvedAt: string | null;
  approvedTextSnapshot: string | null;
}

export interface MediaAsset {
  id: string;
  name: string;
  kind: "image" | "video";
  mimeType: string;
  sizeBytes: number;
  previewUrl?: string;
  source: "upload" | "library";
}

export interface WorkspacePost {
  id: string;
  title: string;
  originalText: string;
  sourceText?: string;
  workflow?: PostWorkflow;
  audienceOrGoal?: string;
  toneOrFormat?: string;
  useWritingVoice?: boolean;
  campaignId?: string | null;
  mediaAssets?: MediaAsset[];
  channels: PlatformId[];
  platformVersions: Partial<Record<PlatformId, PlatformVersion>>;
  status: PostStatus;
  scheduledFor: string | null;
  createdAt: string;
  updatedAt: string;
}

export function isPlatformVersionApproved(
  version: PlatformVersion | undefined,
): boolean {
  return (
    !!version &&
    version.approvedAt != null &&
    version.approvedTextSnapshot === version.text
  );
}

export function wasPlatformVersionEditedSinceApproval(
  version: PlatformVersion | undefined,
): boolean {
  return (
    !!version &&
    version.approvedAt != null &&
    version.approvedTextSnapshot !== null &&
    version.approvedTextSnapshot !== version.text
  );
}

// A post needs review when it is a legacy pending record, or when any
// selected channel version is not currently approved (drafts and
// partially approved posts included). Scheduled posts never need review.
export function postNeedsReview(post: WorkspacePost): boolean {
  if (post.status === "pending_approval") return true;
  if (post.status === "scheduled") return false;
  return (
    post.channels.length > 0 &&
    post.channels.some(
      (id) => !isPlatformVersionApproved(post.platformVersions[id]),
    )
  );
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

// Docs/12 ADR-029 Brand Profile fields (all optional).
export interface BrandProfile {
  name: string;
  description: string;
  industry: string;
  audience: string;
  mission: string;
  communicationStyle: string;
  preferredTone: string;
  writingPreferences: string;
  contentThemes: string;
  callsToAction: string;
  avoidWords: string;
  instructions: string;
}

export const PERSONA_CATEGORIES = [
  "Identity and Background",
  "Writing Style",
  "Content Interests",
  "Preferences and Restrictions",
  "Audience and Goals",
  "Learned Behaviour",
] as const;

export type PersonaCategory = (typeof PERSONA_CATEGORIES)[number];

// Docs/06 §7: every learned memory carries source type, confidence,
// timestamps, concise evidence, and confirmation state.
export interface PersonaMemory {
  id: string;
  category: PersonaCategory;
  text: string;
  sourceType: "explicit" | "observed" | "inferred";
  confidence: "high" | "medium" | "low";
  evidence: string;
  confirmed: boolean;
  createdAt: string;
  updatedAt: string;
}

// Docs/05 §8.9 learning consent (Personal and Collective are separate).
export interface LearningConsent {
  personalLearning: boolean;
  collectiveLearning: boolean;
}

// Docs/03 §14 + 08: connection detail shown per linked account.
export interface ConnectionMeta {
  accountLabel?: string;
  scopes?: string;
  requiresReconnection?: boolean;
}

export type ConnectionMap = Record<PlatformId | SourceId, boolean>;

export interface WorkspaceState {
  posts: WorkspacePost[];
  notifications: WorkspaceNotification[];
  voice: WritingVoice;
  brandProfile: BrandProfile;
  memories: PersonaMemory[];
  learningConsent: LearningConsent;
  connectionMeta: Partial<Record<string, ConnectionMeta>>;
  connections: ConnectionMap;
}

export const EMPTY_BRAND_PROFILE: BrandProfile = {
  name: "",
  description: "",
  industry: "",
  audience: "",
  mission: "",
  communicationStyle: "",
  preferredTone: "",
  writingPreferences: "",
  contentThemes: "",
  callsToAction: "",
  avoidWords: "",
  instructions: "",
};

export const EMPTY_WORKSPACE: WorkspaceState = {
  posts: [],
  notifications: [],
  voice: { tone: "", notes: "", avoid: "" },
  brandProfile: { ...EMPTY_BRAND_PROFILE },
  memories: [],
  learningConsent: { personalLearning: true, collectiveLearning: false },
  connectionMeta: {},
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
      const fallbackUpdatedAt =
        typeof entry.updatedAt === "string"
          ? entry.updatedAt
          : new Date().toISOString();
      const platformVersions: Partial<Record<PlatformId, PlatformVersion>> =
        {};
      if (isRecord(entry.platformVersions)) {
        for (const id of PLATFORM_IDS) {
          const raw = entry.platformVersions[id];
          if (typeof raw === "string") {
            // Legacy shape: plain text with no approval metadata.
            platformVersions[id] = {
              text: raw,
              updatedAt: fallbackUpdatedAt,
              approvedAt: null,
              approvedTextSnapshot: null,
            };
          } else if (isRecord(raw)) {
            platformVersions[id] = {
              text: typeof raw.text === "string" ? raw.text : "",
              updatedAt:
                typeof raw.updatedAt === "string"
                  ? raw.updatedAt
                  : fallbackUpdatedAt,
              approvedAt:
                typeof raw.approvedAt === "string" ? raw.approvedAt : null,
              approvedTextSnapshot:
                typeof raw.approvedTextSnapshot === "string"
                  ? raw.approvedTextSnapshot
                  : null,
            };
          }
        }
      }
      const status = POST_STATUSES.includes(entry.status as PostStatus)
        ? (entry.status as PostStatus)
        : "draft";
      const workflow = (
        ["create_for_me", "help_me_write", "work_with_ideas"] as PostWorkflow[]
      ).includes(entry.workflow as PostWorkflow)
        ? (entry.workflow as PostWorkflow)
        : typeof entry.sourceText === "string" && entry.sourceText
          ? "work_with_ideas"
          : "help_me_write";
      const mediaAssets: MediaAsset[] = [];
      if (Array.isArray(entry.mediaAssets)) {
        for (const asset of entry.mediaAssets.slice(0, 12)) {
          if (!isRecord(asset) || typeof asset.id !== "string") continue;
          const mimeType =
            typeof asset.mimeType === "string" ? asset.mimeType : "";
          mediaAssets.push({
            id: asset.id,
            name: typeof asset.name === "string" ? asset.name : "Media",
            kind:
              asset.kind === "video" || mimeType.startsWith("video/")
                ? "video"
                : "image",
            mimeType,
            sizeBytes:
              typeof asset.sizeBytes === "number" ? asset.sizeBytes : 0,
            previewUrl:
              typeof asset.previewUrl === "string" &&
              asset.previewUrl.startsWith("data:image/") &&
              asset.previewUrl.length <= 350_000
                ? asset.previewUrl
                : undefined,
            source: asset.source === "library" ? "library" : "upload",
          });
        }
      }
      posts.push({
        id: entry.id,
        title: typeof entry.title === "string" ? entry.title : "",
        originalText:
          typeof entry.originalText === "string" ? entry.originalText : "",
        sourceText:
          typeof entry.sourceText === "string" ? entry.sourceText : undefined,
        workflow,
        audienceOrGoal:
          typeof entry.audienceOrGoal === "string"
            ? entry.audienceOrGoal
            : "",
        toneOrFormat:
          typeof entry.toneOrFormat === "string" ? entry.toneOrFormat : "",
        useWritingVoice:
          typeof entry.useWritingVoice === "boolean"
            ? entry.useWritingVoice
            : true,
        campaignId:
          typeof entry.campaignId === "string" ? entry.campaignId : null,
        mediaAssets,
        channels,
        platformVersions,
        status,
        scheduledFor:
          typeof entry.scheduledFor === "string" ? entry.scheduledFor : null,
        createdAt:
          typeof entry.createdAt === "string"
            ? entry.createdAt
            : new Date().toISOString(),
        updatedAt: fallbackUpdatedAt,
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

  const brandProfile = { ...EMPTY_BRAND_PROFILE };
  if (isRecord(value.brandProfile)) {
    for (const key of Object.keys(EMPTY_BRAND_PROFILE) as Array<
      keyof BrandProfile
    >) {
      const field = value.brandProfile[key];
      brandProfile[key] = typeof field === "string" ? field : "";
    }
  }

  const memories: PersonaMemory[] = [];
  if (Array.isArray(value.memories)) {
    for (const entry of value.memories) {
      if (!isRecord(entry) || typeof entry.id !== "string") continue;
      const category = PERSONA_CATEGORIES.includes(
        entry.category as PersonaCategory,
      )
        ? (entry.category as PersonaCategory)
        : "Writing Style";
      memories.push({
        id: entry.id,
        category,
        text: typeof entry.text === "string" ? entry.text : "",
        sourceType:
          entry.sourceType === "observed" || entry.sourceType === "inferred"
            ? entry.sourceType
            : "explicit",
        confidence:
          entry.confidence === "medium" || entry.confidence === "low"
            ? entry.confidence
            : "high",
        evidence: typeof entry.evidence === "string" ? entry.evidence : "",
        confirmed: entry.confirmed === true,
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

  const learningConsent: LearningConsent = {
    personalLearning: true,
    collectiveLearning: false,
  };
  if (isRecord(value.learningConsent)) {
    learningConsent.personalLearning =
      value.learningConsent.personalLearning !== false;
    learningConsent.collectiveLearning =
      value.learningConsent.collectiveLearning === true;
  }

  const connectionMeta: Partial<Record<string, ConnectionMeta>> = {};
  if (isRecord(value.connectionMeta)) {
    for (const [key, entry] of Object.entries(value.connectionMeta)) {
      if (!isRecord(entry)) continue;
      connectionMeta[key] = {
        accountLabel:
          typeof entry.accountLabel === "string" ? entry.accountLabel : undefined,
        scopes: typeof entry.scopes === "string" ? entry.scopes : undefined,
        requiresReconnection: entry.requiresReconnection === true,
      };
    }
  }

  const connections = { ...EMPTY_WORKSPACE.connections };
  if (isRecord(value.connections)) {
    for (const key of [...PLATFORM_IDS, ...SOURCE_IDS]) {
      connections[key] = value.connections[key] === true;
    }
  }

  return {
    posts,
    notifications,
    voice,
    brandProfile,
    memories,
    learningConsent,
    connectionMeta,
    connections,
  };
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

export function subscribeWorkspace(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getWorkspaceSnapshot(): WorkspaceState {
  return cachedState;
}

export function getServerWorkspaceSnapshot(): WorkspaceState {
  return EMPTY_WORKSPACE;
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
  workflow?: PostWorkflow;
  audienceOrGoal?: string;
  toneOrFormat?: string;
  useWritingVoice?: boolean;
  campaignId?: string | null;
  mediaAssets?: MediaAsset[];
  channels: PlatformId[];
  platformVersions: Partial<Record<PlatformId, PlatformVersion>>;
  status: PostStatus;
  scheduledFor?: string | null;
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
      sourceText: input.sourceText ?? existing?.sourceText,
      workflow: input.workflow ?? existing?.workflow ?? "create_for_me",
      audienceOrGoal: input.audienceOrGoal ?? existing?.audienceOrGoal ?? "",
      toneOrFormat: input.toneOrFormat ?? existing?.toneOrFormat ?? "",
      useWritingVoice:
        input.useWritingVoice ?? existing?.useWritingVoice ?? true,
      campaignId: input.campaignId ?? existing?.campaignId ?? null,
      mediaAssets: input.mediaAssets ?? existing?.mediaAssets ?? [],
      channels: input.channels,
      platformVersions: input.platformVersions,
      status: input.status,
      scheduledFor:
        input.scheduledFor !== undefined
          ? input.scheduledFor
          : (existing?.scheduledFor ?? null),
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

export function setPlatformVersionApproved(
  postId: string,
  platform: PlatformId,
  approved: boolean,
) {
  const now = new Date().toISOString();
  mutate((state) => ({
    ...state,
    posts: state.posts.map((post) => {
      if (post.id !== postId) return post;
      const current = post.platformVersions[platform] ?? {
        text: "",
        updatedAt: now,
        approvedAt: null,
        approvedTextSnapshot: null,
      };
      const updated: PlatformVersion = approved
        ? {
            ...current,
            approvedAt: now,
            approvedTextSnapshot: current.text,
          }
        : { ...current, approvedAt: null, approvedTextSnapshot: null };
      return {
        ...post,
        platformVersions: { ...post.platformVersions, [platform]: updated },
        updatedAt: now,
      };
    }),
  }));
}

export function approveAllPlatformVersions(postId: string) {
  const now = new Date().toISOString();
  mutate((state) => ({
    ...state,
    posts: state.posts.map((post) => {
      if (post.id !== postId) return post;
      const platformVersions = { ...post.platformVersions };
      for (const id of post.channels) {
        const current = platformVersions[id] ?? {
          text: post.originalText,
          updatedAt: now,
          approvedAt: null,
          approvedTextSnapshot: null,
        };
        platformVersions[id] = {
          ...current,
          approvedAt: now,
          approvedTextSnapshot: current.text,
        };
      }
      return { ...post, platformVersions, updatedAt: now };
    }),
  }));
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

// --- Brand Profile, memories, consent, connections (docs/12 ADR-029,
// docs/06 §7, docs/05 §8.9) ----------------------------------------------

export function saveBrandProfile(profile: BrandProfile) {
  mutate((state) => ({ ...state, brandProfile: { ...profile } }));
}

export function addPersonaMemory(input: {
  category: PersonaCategory;
  text: string;
  sourceType: PersonaMemory["sourceType"];
  confidence: PersonaMemory["confidence"];
  evidence?: string;
}): PersonaMemory {
  const now = new Date().toISOString();
  const memory: PersonaMemory = {
    id: createWorkspaceId(),
    category: input.category,
    text: input.text,
    sourceType: input.sourceType,
    confidence: input.confidence,
    evidence: input.evidence ?? "",
    confirmed: input.sourceType === "explicit",
    createdAt: now,
    updatedAt: now,
  };
  mutate((state) => ({
    ...state,
    memories: [memory, ...state.memories].slice(0, 200),
  }));
  return memory;
}

export function updatePersonaMemory(
  id: string,
  patch: Partial<{
    category: PersonaCategory;
    text: string;
    sourceType: PersonaMemory["sourceType"];
    confidence: PersonaMemory["confidence"];
    evidence: string;
    confirmed: boolean;
  }>,
) {
  const now = new Date().toISOString();
  mutate((state) => ({
    ...state,
    memories: state.memories.map((memory) =>
      memory.id === id ? { ...memory, ...patch, updatedAt: now } : memory,
    ),
  }));
}

export function deletePersonaMemory(id: string) {
  mutate((state) => ({
    ...state,
    memories: state.memories.filter((memory) => memory.id !== id),
  }));
}

// Resetting Persona clears voice, brand profile, and memories only.
// Posts, drafts, and media are never touched (docs/03 §12).
export function resetPersona() {
  mutate((state) => ({
    ...state,
    voice: { tone: "", notes: "", avoid: "" },
    brandProfile: { ...EMPTY_BRAND_PROFILE },
    memories: [],
  }));
}

export function setLearningConsent(
  key: keyof LearningConsent,
  value: boolean,
) {
  mutate((state) => ({
    ...state,
    learningConsent: { ...state.learningConsent, [key]: value },
  }));
}

export function setConnectionState(
  id: PlatformId | SourceId,
  connected: boolean,
  meta?: ConnectionMeta,
) {
  mutate((state) => ({
    ...state,
    connections: { ...state.connections, [id]: connected },
    connectionMeta: meta
      ? { ...state.connectionMeta, [id]: meta }
      : state.connectionMeta,
  }));
}
