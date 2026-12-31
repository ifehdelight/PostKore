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

// Docs/12 ADR-029 Brand Profile fields (all optional). The flat legacy
// fields stay for saved stores; the grouped ADR fields alias them.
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
  brandName: string;
  identitySummary: string;
  brandVoice: string;
  targetAudience: string;
  platformPreferences: Partial<Record<PlatformId, string>>;
  referenceResources: BrandReferenceResource[];
  writingExamples: BrandWritingExample[];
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

// Docs/06 §7 + docs/05 §8.9: every memory carries its source, confidence,
// and last-updated date. `source` albums user-added / user-edited / learned.
export interface PersonaMemory {
  id: string;
  category: PersonaCategory;
  text: string;
  source: "user_added" | "user_edited" | "learned";
  confidence: "Confirmed" | "High" | "Medium" | "Low";
  evidence: string;
  updatedAt: string;
  // Legacy fields kept readable for previously saved stores.
  sourceType?: "explicit" | "observed" | "inferred";
  createdAt?: string;
  confirmed?: boolean;
}

export interface PersonaSuggestion {
  id: string;
  category: PersonaCategory;
  text: string;
  source: string;
  confidence: "High" | "Medium" | "Low";
  createdAt: string;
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

export interface BrandReferenceResource {
  id: string;
  label: string;
  value: string;
  addedAt: string;
}

export interface BrandWritingExample {
  id: string;
  title: string;
  text: string;
  addedAt: string;
}

// Docs/05 §8.9 persona shape: quick voice fields plus memories and
// (strictly empty-seeded) uncertain suggestions awaiting review.
export interface PersonaState {
  toneStyle: string;
  writingNotes: string;
  avoidPhrases: string;
  suggestions: PersonaSuggestion[];
  updatedAt: string | null;
}

export interface PersonalInfo {
  displayName: string;
  handle: string;
  bio: string;
  updatedAt: string | null;
}

export interface NotificationPrefs {
  approvalReminders: boolean;
  scheduleUpdates: boolean;
  accountAlerts: boolean;
}

export type ConnectionMap = Record<PlatformId | SourceId, boolean>;

export interface WorkspaceState {
  posts: WorkspacePost[];
  notifications: WorkspaceNotification[];
  voice: WritingVoice;
  personalInfo: PersonalInfo;
  brandProfile: BrandProfile;
  memories: PersonaMemory[];
  persona: PersonaState;
  learningConsent: LearningConsent;
  notificationPrefs: NotificationPrefs;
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
  brandName: "",
  identitySummary: "",
  brandVoice: "",
  targetAudience: "",
  platformPreferences: {},
  referenceResources: [],
  writingExamples: [],
};

export const EMPTY_WORKSPACE: WorkspaceState = {
  posts: [],
  notifications: [],
  voice: { tone: "", notes: "", avoid: "" },
  personalInfo: { displayName: "", handle: "", bio: "", updatedAt: null },
  brandProfile: { ...EMPTY_BRAND_PROFILE },
  memories: [],
  persona: {
    toneStyle: "",
    writingNotes: "",
    avoidPhrases: "",
    suggestions: [],
    updatedAt: null,
  },
  learningConsent: { personalLearning: false, collectiveLearning: false },
  notificationPrefs: {
    approvalReminders: true,
    scheduleUpdates: true,
    accountAlerts: true,
  },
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
    const stringKeys: Array<
      "name" | "description" | "industry" | "audience" | "mission" |
      "communicationStyle" | "preferredTone" | "writingPreferences" |
      "contentThemes" | "callsToAction" | "avoidWords" | "instructions" |
      "brandName" | "identitySummary" | "brandVoice" | "targetAudience"
    > = [
      "name", "description", "industry", "audience", "mission",
      "communicationStyle", "preferredTone", "writingPreferences",
      "contentThemes", "callsToAction", "avoidWords", "instructions",
      "brandName", "identitySummary", "brandVoice", "targetAudience",
    ];
    for (const key of stringKeys) {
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
      const rawConfidence =
        typeof entry.confidence === "string" ? entry.confidence : "";
      const confidence: PersonaMemory["confidence"] =
        rawConfidence === "Confirmed"
          ? "Confirmed"
          : rawConfidence === "High" || rawConfidence === "high"
            ? "High"
            : rawConfidence === "Medium" || rawConfidence === "medium"
              ? "Medium"
              : rawConfidence === "Low" || rawConfidence === "low"
                ? "Low"
                : entry.confirmed === true
                  ? "Confirmed"
                  : "High";
      const source: PersonaMemory["source"] =
        entry.source === "user_edited" || entry.source === "learned"
          ? entry.source
          : "user_added";
      memories.push({
        id: entry.id,
        category,
        text: typeof entry.text === "string" ? entry.text : "",
        source,
        confidence,
        evidence: typeof entry.evidence === "string" ? entry.evidence : "",
        updatedAt:
          typeof entry.updatedAt === "string"
            ? entry.updatedAt
            : new Date().toISOString(),
        sourceType:
          entry.sourceType === "observed" || entry.sourceType === "inferred"
            ? entry.sourceType
            : "explicit",
        createdAt:
          typeof entry.createdAt === "string"
            ? entry.createdAt
            : new Date().toISOString(),
        confirmed: entry.confirmed === true || confidence === "Confirmed",
      });
    }
  }

  const learningConsent: LearningConsent = {
    personalLearning: false,
    collectiveLearning: false,
  };
  if (isRecord(value.learningConsent)) {
    // Honest default: both stay off until the user opts in. Previously
    // saved explicit choices are preserved exactly as stored.
    learningConsent.personalLearning =
      value.learningConsent.personalLearning === true;
    learningConsent.collectiveLearning =
      value.learningConsent.collectiveLearning === true;
  }

  const personalInfo: PersonalInfo = {
    displayName: "",
    handle: "",
    bio: "",
    updatedAt: null,
  };
  if (isRecord(value.personalInfo)) {
    personalInfo.displayName =
      typeof value.personalInfo.displayName === "string"
        ? value.personalInfo.displayName
        : "";
    personalInfo.handle =
      typeof value.personalInfo.handle === "string"
        ? value.personalInfo.handle
        : "";
    personalInfo.bio =
      typeof value.personalInfo.bio === "string" ? value.personalInfo.bio : "";
    personalInfo.updatedAt =
      typeof value.personalInfo.updatedAt === "string"
        ? value.personalInfo.updatedAt
        : null;
  }

  const persona: PersonaState = {
    toneStyle: voice.tone,
    writingNotes: voice.notes,
    avoidPhrases: voice.avoid,
    suggestions: [],
    updatedAt: null,
  };
  if (isRecord(value.persona)) {
    persona.toneStyle =
      typeof value.persona.toneStyle === "string"
        ? value.persona.toneStyle
        : voice.tone;
    persona.writingNotes =
      typeof value.persona.writingNotes === "string"
        ? value.persona.writingNotes
        : voice.notes;
    persona.avoidPhrases =
      typeof value.persona.avoidPhrases === "string"
        ? value.persona.avoidPhrases
        : voice.avoid;
    persona.updatedAt =
      typeof value.persona.updatedAt === "string"
        ? value.persona.updatedAt
        : null;
    if (Array.isArray(value.persona.suggestions)) {
      for (const entry of value.persona.suggestions) {
        if (!isRecord(entry) || typeof entry.id !== "string") continue;
        const category = PERSONA_CATEGORIES.includes(
          entry.category as PersonaCategory,
        )
          ? (entry.category as PersonaCategory)
          : "Writing Style";
        persona.suggestions.push({
          id: entry.id,
          category,
          text: typeof entry.text === "string" ? entry.text : "",
          source: typeof entry.source === "string" ? entry.source : "learned",
          confidence:
            entry.confidence === "Medium" || entry.confidence === "Low"
              ? entry.confidence
              : "High",
          createdAt:
            typeof entry.createdAt === "string"
              ? entry.createdAt
              : new Date().toISOString(),
        });
      }
    }
  }

  const notificationPrefs: NotificationPrefs = {
    approvalReminders: true,
    scheduleUpdates: true,
    accountAlerts: true,
  };
  if (isRecord(value.notificationPrefs)) {
    notificationPrefs.approvalReminders =
      value.notificationPrefs.approvalReminders !== false;
    notificationPrefs.scheduleUpdates =
      value.notificationPrefs.scheduleUpdates !== false;
    notificationPrefs.accountAlerts =
      value.notificationPrefs.accountAlerts !== false;
  }

  // ADR-029 grouped fields read from the flat brandProfile when present.
  const platformPreferences: Partial<Record<PlatformId, string>> = {};
  if (isRecord(value.brandProfile) && isRecord(value.brandProfile.platformPreferences)) {
    for (const id of PLATFORM_IDS) {
      const text = (value.brandProfile.platformPreferences as Record<string, unknown>)[id];
      if (typeof text === "string" && text.trim() !== "") {
        platformPreferences[id] = text;
      }
    }
  }
  const referenceResources: BrandReferenceResource[] = [];
  if (isRecord(value.brandProfile) && Array.isArray(value.brandProfile.referenceResources)) {
    for (const entry of value.brandProfile.referenceResources) {
      if (!isRecord(entry) || typeof entry.id !== "string") continue;
      referenceResources.push({
        id: entry.id,
        label: typeof entry.label === "string" ? entry.label : "",
        value: typeof entry.value === "string" ? entry.value : "",
        addedAt:
          typeof entry.addedAt === "string"
            ? entry.addedAt
            : new Date().toISOString(),
      });
    }
  }
  const writingExamples: BrandWritingExample[] = [];
  if (isRecord(value.brandProfile) && Array.isArray(value.brandProfile.writingExamples)) {
    for (const entry of value.brandProfile.writingExamples) {
      if (!isRecord(entry) || typeof entry.id !== "string") continue;
      writingExamples.push({
        id: entry.id,
        title: typeof entry.title === "string" ? entry.title : "",
        text: typeof entry.text === "string" ? entry.text : "",
        addedAt:
          typeof entry.addedAt === "string"
            ? entry.addedAt
            : new Date().toISOString(),
      });
    }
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
    personalInfo,
    brandProfile: {
      ...brandProfile,
      brandName: brandProfile.name,
      identitySummary: brandProfile.description,
      brandVoice: `${brandProfile.preferredTone} ${brandProfile.communicationStyle}`.trim(),
      targetAudience: brandProfile.audience,
      platformPreferences,
      referenceResources,
      writingExamples,
    },
    memories,
    persona,
    learningConsent,
    notificationPrefs,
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
let localPersistenceEnabled = true;
let serverOwnedNotifications = false;

/** Enable or disable localStorage persistence (API mode disables it). */
export function setLocalPersistenceEnabled(enabled: boolean) {
  localPersistenceEnabled = enabled;
}

/** When true, addNotification is a no-op because the backend owns notifications. */
export function setServerOwnedNotifications(enabled: boolean) {
  serverOwnedNotifications = enabled;
}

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
  if (localPersistenceEnabled) saveLocalWorkspace(state);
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
  if (serverOwnedNotifications) {
    return {
      id: createWorkspaceId(),
      title: input.title,
      body: input.body,
      href: sanitizeHref(input.href),
      read: false,
      createdAt: new Date().toISOString(),
    };
  }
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
  const now = new Date().toISOString();
  mutate((state) => ({
    ...state,
    voice: { ...voice },
    persona: {
      ...state.persona,
      toneStyle: voice.tone,
      writingNotes: voice.notes,
      avoidPhrases: voice.avoid,
      updatedAt: now,
    },
  }));
}

export function resetWritingVoice() {
  mutate((state) => ({
    ...state,
    voice: { tone: "", notes: "", avoid: "" },
    persona: {
      ...state.persona,
      toneStyle: "",
      writingNotes: "",
      avoidPhrases: "",
    },
  }));
}

export function updatePersona(patch: Partial<{
  toneStyle: string;
  writingNotes: string;
  avoidPhrases: string;
}>) {
  const now = new Date().toISOString();
  mutate((state) => ({
    ...state,
    persona: { ...state.persona, ...patch, updatedAt: now },
    voice: {
      tone: patch.toneStyle ?? state.voice.tone,
      notes: patch.writingNotes ?? state.voice.notes,
      avoid: patch.avoidPhrases ?? state.voice.avoid,
    },
  }));
}

export function updatePersonalInfo(info: PersonalInfo) {
  mutate((state) => ({
    ...state,
    personalInfo: { ...info, updatedAt: new Date().toISOString() },
  }));
}

export function updateNotificationPrefs(
  patch: Partial<NotificationPrefs>,
) {
  mutate((state) => ({
    ...state,
    notificationPrefs: { ...state.notificationPrefs, ...patch },
  }));
}

// --- Brand Profile, memories, consent, connections (docs/12 ADR-029,
// docs/06 §7, docs/05 §8.9) ----------------------------------------------

export function saveBrandProfile(profile: BrandProfile) {
  mutate((state) => ({ ...state, brandProfile: { ...profile } }));
}

export function updateBrandProfile(patch: Partial<BrandProfile>) {
  mutate((state) => ({
    ...state,
    brandProfile: { ...state.brandProfile, ...patch },
  }));
}

export function addPersonaMemory(input: {
  category: PersonaCategory;
  text: string;
  sourceType?: PersonaMemory["sourceType"];
  source?: PersonaMemory["source"];
  confidence?: PersonaMemory["confidence"];
  evidence?: string;
}): PersonaMemory {
  const now = new Date().toISOString();
  const source = input.source ?? "user_added";
  const confidence = input.confidence ?? "Confirmed";
  const memory: PersonaMemory = {
    id: createWorkspaceId(),
    category: input.category,
    text: input.text,
    source,
    confidence,
    evidence: input.evidence ?? "",
    updatedAt: now,
    sourceType: input.sourceType ?? "explicit",
    createdAt: now,
    confirmed: confidence === "Confirmed",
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
    source: PersonaMemory["source"];
    confidence: PersonaMemory["confidence"];
    evidence: string;
    confirmed: boolean;
  }>,
) {
  const now = new Date().toISOString();
  mutate((state) => ({
    ...state,
    memories: state.memories.map((memory) => {
      if (memory.id !== id) return memory;
      const next: PersonaMemory = {
        ...memory,
        ...patch,
        updatedAt: now,
        source: patch.text !== undefined ? "user_edited" : memory.source,
      };
      if (patch.confirmed !== undefined) {
        next.confirmed = patch.confirmed;
        next.confidence = patch.confirmed ? "Confirmed" : next.confidence;
      }
      return next;
    }),
  }));
}

export function acceptSuggestion(suggestionId: string) {
  let accepted: PersonaMemory | null = null;
  mutate((state) => {
    const suggestion = state.persona.suggestions.find(
      (entry) => entry.id === suggestionId,
    );
    if (!suggestion) return state;
    const now = new Date().toISOString();
    accepted = {
      id: createWorkspaceId(),
      category: suggestion.category,
      text: suggestion.text,
      source: "learned",
      confidence: suggestion.confidence,
      evidence: suggestion.source,
      updatedAt: now,
      createdAt: now,
      sourceType: "inferred",
      confirmed: false,
    };
    return {
      ...state,
      memories: [accepted, ...state.memories].slice(0, 200),
      persona: {
        ...state.persona,
        suggestions: state.persona.suggestions.filter(
          (entry) => entry.id !== suggestionId,
        ),
      },
    };
  });
  return accepted;
}

export function dismissSuggestion(suggestionId: string) {
  mutate((state) => ({
    ...state,
    persona: {
      ...state.persona,
      suggestions: state.persona.suggestions.filter(
        (entry) => entry.id !== suggestionId,
      ),
    },
  }));
}

export function exportWorkspaceJson(): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      posts: cachedState.posts,
      memories: cachedState.memories,
      persona: cachedState.persona,
      voice: cachedState.voice,
      brandProfile: cachedState.brandProfile,
      personalInfo: cachedState.personalInfo,
      learningConsent: cachedState.learningConsent,
      notificationPrefs: cachedState.notificationPrefs,
      connections: cachedState.connections,
      connectionMeta: cachedState.connectionMeta,
      notifications: cachedState.notifications,
    },
    null,
    2,
  );
}

export function deletePersonaMemory(id: string) {
  mutate((state) => ({
    ...state,
    memories: state.memories.filter((memory) => memory.id !== id),
  }));
}

// Resetting Persona clears voice, memories, and suggestions only.
// Posts, drafts, brand profile, and media are never touched (docs/03 §12).
export function resetPersona() {
  mutate((state) => ({
    ...state,
    voice: { tone: "", notes: "", avoid: "" },
    persona: {
      toneStyle: "",
      writingNotes: "",
      avoidPhrases: "",
      suggestions: [],
      updatedAt: new Date().toISOString(),
    },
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

export function updateLearningConsent(patch: Partial<LearningConsent>) {
  mutate((state) => ({
    ...state,
    learningConsent: { ...state.learningConsent, ...patch },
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
