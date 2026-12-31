import {
  ApiError,
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from "@/lib/api-client";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  PLATFORM_IDS,
  SOURCE_IDS,
  isPlatformVersionApproved,
  sanitizeWorkspaceState,
  type BrandProfile,
  type ConnectionMap,
  type MediaAsset,
  type PersonaMemory,
  type PlatformId,
  type PlatformVersion,
  type PostStatus,
  type WorkspacePost,
  type WorkspaceState,
} from "@/lib/workspace";

/**
 * REST synchronization between the synchronous client workspace store and
 * the FastAPI backend. Hydration maps backend payloads onto WorkspaceState;
 * writes are snapshot diffs translated into ordered REST calls. The store's
 * public action signatures are unchanged, so screens keep working
 * optimistically while this engine persists in the background.
 */

const FRONTEND_TO_BACKEND_PLATFORM: Record<PlatformId, string> = {
  x: "x",
  instagram: "instagram_professional",
  linkedin: "linkedin",
  facebook: "facebook_pages",
  threads: "threads",
};

const BACKEND_TO_FRONTEND_PLATFORM: Record<string, PlatformId> = {
  x: "x",
  instagram_professional: "instagram",
  linkedin: "linkedin",
  facebook_pages: "facebook",
  threads: "threads",
};

const CONNECTION_PROVIDER_TO_FRONTEND: Record<string, string> = {
  x: "x",
  instagram: "instagram",
  instagram_professional: "instagram",
  linkedin: "linkedin",
  facebook: "facebook",
  facebook_pages: "facebook",
  threads: "threads",
  github: "github",
  gitlab: "gitlab",
  google_drive: "google-drive",
  "google-drive": "google-drive",
};

interface BackendMe {
  display_name: string;
  handle: string;
  bio: string;
  email: string | null;
  workspace_id: string | null;
  updated_at?: string | null;
}

interface BackendVersion {
  platform: string;
  content_text: string;
  status: string;
  approved_at: string | null;
  approved_text_snapshot: string | null;
  scheduled_for: string | null;
  updated_at?: string | null;
}

interface BackendPost {
  id: string;
  campaign_id: string | null;
  workflow: string;
  title: string;
  original_text: string;
  source_text: string | null;
  audience_or_goal: string;
  tone_or_format: string;
  use_writing_voice: boolean;
  versions: BackendVersion[];
  media_asset_ids: string[];
  created_at: string;
  updated_at: string;
}

interface BackendMedia {
  id: string;
  storage_path: string;
  original_filename: string;
  kind: string;
  mime_type: string;
  size_bytes: number;
  source: string;
}

interface BackendConnection {
  provider: string;
  kind: string;
  account_label: string;
  status: string;
  granted_scopes: unknown;
}

interface BackendNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  target_route: string;
  read_at: string | null;
  created_at: string;
}

interface BackendBrand {
  brand_name?: string;
  identity_summary?: string;
  brand_voice?: string;
  target_audience?: string;
  platform_preferences?: Record<string, string>;
  description?: string;
  industry?: string;
  audience?: string;
  mission?: string;
  communication_style?: string;
  preferred_tone?: string;
  writing_preferences?: string;
  content_themes?: string;
  calls_to_action?: string;
  avoid_words?: string;
  instructions?: string;
}

interface BackendBrandItem {
  id: string;
  label?: string;
  value?: string;
  title?: string;
  text?: string;
  added_at?: string | null;
}

let activeWorkspaceId: string | null = null;
const mediaStoragePaths = new Map<string, string>();
const registeredMediaIds = new Set<string>();

export function getActiveWorkspaceId(): string | null {
  return activeWorkspaceId;
}

export function getMediaStoragePath(mediaId: string): string | undefined {
  return mediaStoragePaths.get(mediaId);
}

function toFrontendPlatform(value: string): PlatformId {
  return (BACKEND_TO_FRONTEND_PLATFORM[value] ?? value) as PlatformId;
}

function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function isApproved(version: PlatformVersion | undefined): boolean {
  return isPlatformVersionApproved(version);
}

function derivePostStatus(
  channels: PlatformId[],
  versions: Partial<Record<PlatformId, PlatformVersion>>,
  scheduledFor: string | null,
): PostStatus {
  if (scheduledFor) return "scheduled";
  if (
    channels.length > 0 &&
    channels.every((id) => isApproved(versions[id]))
  ) {
    return "approved";
  }
  return "draft";
}

function mapPost(
  backendPost: BackendPost,
  mediaById: Map<string, MediaAsset>,
): WorkspacePost {
  const channels: PlatformId[] = [];
  const platformVersions: Partial<Record<PlatformId, PlatformVersion>> = {};
  let scheduledFor: string | null = null;
  for (const version of backendPost.versions) {
    const platformId = toFrontendPlatform(version.platform);
    if (!channels.includes(platformId)) channels.push(platformId);
    platformVersions[platformId] = {
      text: version.content_text,
      updatedAt: version.updated_at ?? backendPost.updated_at,
      approvedAt: version.approved_at,
      approvedTextSnapshot: version.approved_text_snapshot,
    };
    if (
      version.scheduled_for &&
      (!scheduledFor ||
        new Date(version.scheduled_for).getTime() <
          new Date(scheduledFor).getTime())
    ) {
      scheduledFor = version.scheduled_for;
    }
  }
  const mediaAssets = backendPost.media_asset_ids
    .map((id) => mediaById.get(id))
    .filter((asset): asset is MediaAsset => asset !== undefined);
  return {
    id: backendPost.id,
    title: backendPost.title,
    originalText: backendPost.original_text,
    sourceText: backendPost.source_text ?? undefined,
    workflow: (backendPost.workflow || "create_for_me") as WorkspacePost["workflow"],
    audienceOrGoal: backendPost.audience_or_goal,
    toneOrFormat: backendPost.tone_or_format,
    useWritingVoice: backendPost.use_writing_voice,
    campaignId: backendPost.campaign_id,
    mediaAssets,
    channels,
    platformVersions,
    status: derivePostStatus(channels, platformVersions, scheduledFor),
    scheduledFor,
    createdAt: backendPost.created_at,
    updatedAt: backendPost.updated_at,
  };
}

function mapBrand(
  backendBrand: BackendBrand,
  resources: BackendBrandItem[],
  examples: BackendBrandItem[],
): BrandProfile {
  const brandName = backendBrand.brand_name ?? "";
  return {
    name: brandName,
    description: backendBrand.description ?? "",
    industry: backendBrand.industry ?? "",
    audience: backendBrand.audience ?? "",
    mission: backendBrand.mission ?? "",
    communicationStyle: backendBrand.communication_style ?? "",
    preferredTone: backendBrand.preferred_tone ?? "",
    writingPreferences: backendBrand.writing_preferences ?? "",
    contentThemes: backendBrand.content_themes ?? "",
    callsToAction: backendBrand.calls_to_action ?? "",
    avoidWords: backendBrand.avoid_words ?? "",
    instructions: backendBrand.instructions ?? "",
    brandName,
    identitySummary: backendBrand.identity_summary ?? "",
    brandVoice: backendBrand.brand_voice ?? "",
    targetAudience: backendBrand.target_audience ?? "",
    platformPreferences: backendBrand.platform_preferences ?? {},
    referenceResources: resources.map((item) => ({
      id: item.id,
      label: item.label ?? "",
      value: item.value ?? "",
      addedAt: item.added_at ?? "",
    })),
    writingExamples: examples.map((item) => ({
      id: item.id,
      title: item.title ?? "",
      text: item.text ?? "",
      addedAt: item.added_at ?? "",
    })),
  };
}

function brandUpdatePayload(brand: BrandProfile): Record<string, unknown> {
  return {
    brand_name: brand.brandName || brand.name,
    identity_summary: brand.identitySummary || brand.description,
    brand_voice:
      brand.brandVoice || brand.communicationStyle || brand.preferredTone,
    target_audience: brand.targetAudience || brand.audience,
    platform_preferences: brand.platformPreferences ?? {},
    description: brand.description,
    industry: brand.industry,
    audience: brand.audience,
    mission: brand.mission,
    communication_style: brand.communicationStyle,
    preferred_tone: brand.preferredTone,
    writing_preferences: brand.writingPreferences,
    content_themes: brand.contentThemes,
    calls_to_action: brand.callsToAction,
    avoid_words: brand.avoidWords,
    instructions: brand.instructions,
  };
}

export async function fetchWorkspaceStateFromApi(): Promise<WorkspaceState> {
  const me = await apiGet<BackendMe>("/api/v1/me");
  const workspaceId = me.workspace_id;
  if (!workspaceId) throw new Error("Workspace is not ready yet.");
  activeWorkspaceId = workspaceId;
  const base = `/api/v1/workspaces/${workspaceId}`;
  const [posts, persona, memories, suggestions, consent, brand] =
    await Promise.all([
      apiGet<BackendPost[]>(`${base}/posts`),
      apiGet<{
        tone_style?: string;
        writing_notes?: string;
        avoid_phrases?: string;
        updated_at?: string | null;
      }>(`${base}/persona`),
      apiGet<PersonaMemory[]>(`${base}/persona/memories`),
      apiGet<
        Array<{
          id: string;
          category: PersonaMemory["category"];
          text: string;
          source: string;
          confidence: "High" | "Medium" | "Low";
          created_at?: string | null;
        }>
      >(`${base}/persona/suggestions`),
      apiGet<{ personal_learning?: boolean; collective_learning?: boolean }>(
        `${base}/learning/consent`,
      ),
      apiGet<BackendBrand>(`${base}/brand-profile`),
    ]);
  const [resources, examples, media, connections, notifications, prefs] =
    await Promise.all([
      apiGet<BackendBrandItem[]>(`${base}/brand-profile/resources`),
      apiGet<BackendBrandItem[]>(`${base}/brand-profile/examples`),
      apiGet<BackendMedia[]>(`${base}/media`),
      apiGet<BackendConnection[]>(`${base}/connections`),
      apiGet<BackendNotification[]>(`${base}/notifications`),
      apiGet<{
        approval_reminders?: boolean;
        schedule_updates?: boolean;
        account_alerts?: boolean;
      }>(`${base}/notification-preferences`),
    ]);

  mediaStoragePaths.clear();
  registeredMediaIds.clear();
  const mediaById = new Map<string, MediaAsset>();
  for (const item of media) {
    mediaStoragePaths.set(item.id, item.storage_path);
    registeredMediaIds.add(item.id);
    mediaById.set(item.id, {
      id: item.id,
      name: item.original_filename,
      kind: item.kind === "video" ? "video" : "image",
      mimeType: item.mime_type,
      sizeBytes: item.size_bytes,
      source: item.source === "google_drive" ? "library" : "upload",
    });
  }

  const connectionMap = Object.fromEntries(
    [...PLATFORM_IDS, ...SOURCE_IDS].map((id) => [id, false]),
  ) as ConnectionMap;
  const connectionMeta: WorkspaceState["connectionMeta"] = {};
  for (const row of connections) {
    const frontendId =
      CONNECTION_PROVIDER_TO_FRONTEND[row.provider.toLowerCase()];
    if (!frontendId || !(frontendId in connectionMap)) continue;
    connectionMap[frontendId as keyof ConnectionMap] =
      row.status === "connected";
    connectionMeta[frontendId] = {
      accountLabel: row.account_label || undefined,
      scopes: Array.isArray(row.granted_scopes)
        ? row.granted_scopes.map(String).join(", ") || undefined
        : undefined,
      requiresReconnection: row.status === "reconnect_required",
    };
  }

  return {
    posts: posts.map((post) => mapPost(post, mediaById)),
    notifications: notifications.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      href: item.target_route,
      read: item.read_at !== null,
      createdAt: item.created_at,
    })),
    voice: {
      tone: persona.tone_style ?? "",
      notes: persona.writing_notes ?? "",
      avoid: persona.avoid_phrases ?? "",
    },
    personalInfo: {
      displayName: me.display_name ?? "",
      handle: me.handle ?? "",
      bio: me.bio ?? "",
      updatedAt: me.updated_at ?? null,
    },
    brandProfile: mapBrand(brand, resources, examples),
    memories: memories.map((item) => ({
      id: item.id,
      category: item.category,
      text: item.text,
      source: item.source,
      confidence: item.confidence,
      evidence: item.evidence ?? "",
      updatedAt: item.updatedAt ?? item.createdAt ?? "",
      createdAt: item.createdAt,
    })),
    persona: {
      toneStyle: persona.tone_style ?? "",
      writingNotes: persona.writing_notes ?? "",
      avoidPhrases: persona.avoid_phrases ?? "",
      suggestions: suggestions.map((item) => ({
        id: item.id,
        category: item.category,
        text: item.text,
        source: item.source,
        confidence: item.confidence,
        createdAt: item.created_at ?? "",
      })),
      updatedAt: persona.updated_at ?? null,
    },
    learningConsent: {
      personalLearning: Boolean(consent.personal_learning),
      collectiveLearning: Boolean(consent.collective_learning),
    },
    notificationPrefs: {
      approvalReminders: prefs.approval_reminders ?? true,
      scheduleUpdates: prefs.schedule_updates ?? true,
      accountAlerts: prefs.account_alerts ?? true,
    },
    connectionMeta,
    connections: connectionMap,
  };
}

export async function registerAndUploadMedia(
  asset: MediaAsset,
  file: File,
): Promise<MediaAsset> {
  const workspaceId = activeWorkspaceId;
  if (!workspaceId) throw new Error("Workspace is not ready yet.");
  const registered = await apiPost<BackendMedia>(
    `/api/v1/workspaces/${workspaceId}/media`,
    {
      id: asset.id,
      original_filename: asset.name,
      kind: asset.kind,
      mime_type: asset.mimeType,
      size_bytes: asset.sizeBytes,
      source: "upload",
    },
  );
  mediaStoragePaths.set(registered.id, registered.storage_path);
  registeredMediaIds.add(registered.id);
  const client = getSupabaseClient();
  if (!client) throw new Error("Upload is not available right now.");
  const { error } = await client.storage
    .from("media-assets")
    .upload(registered.storage_path, file, {
      contentType: file.type || undefined,
      upsert: false,
    });
  if (error) {
    registeredMediaIds.delete(registered.id);
    mediaStoragePaths.delete(registered.id);
    try {
      await apiDelete(
        `/api/v1/workspaces/${workspaceId}/media/${registered.id}`,
      );
    } catch {
      // Best-effort orphan cleanup only.
    }
    throw new Error("Upload failed. Please try again.");
  }
  return asset;
}

export async function resolveMediaPreviewUrl(
  asset: MediaAsset,
): Promise<string | null> {
  if (asset.previewUrl) return asset.previewUrl;
  const path = mediaStoragePaths.get(asset.id);
  const client = getSupabaseClient();
  if (!path || !client) return null;
  const { data, error } = await client.storage
    .from("media-assets")
    .createSignedUrl(path, 3600);
  return error ? null : data.signedUrl;
}

function postPayload(post: WorkspacePost): Record<string, unknown> {
  return {
    title: post.title,
    original_text: post.originalText,
    source_text: post.sourceText ?? null,
    workflow: post.workflow ?? "create_for_me",
    audience_or_goal: post.audienceOrGoal ?? "",
    tone_or_format: post.toneOrFormat ?? "",
    use_writing_voice: post.useWritingVoice ?? true,
    campaign_id: post.campaignId ?? null,
    versions: post.channels.map((platformId) => ({
      platform: FRONTEND_TO_BACKEND_PLATFORM[platformId],
      content_text:
        post.platformVersions[platformId]?.text ?? post.originalText,
    })),
    media_asset_ids: (post.mediaAssets ?? [])
      .map((asset) => asset.id)
      .filter((id) => registeredMediaIds.has(id)),
  };
}

async function diffAndSync(
  prev: WorkspaceState,
  next: WorkspaceState,
): Promise<void> {
  console.log("[diag-sync] diff start");
  const workspaceId = activeWorkspaceId;
  if (!workspaceId) throw new Error("Workspace is not ready yet.");
  const base = `/api/v1/workspaces/${workspaceId}`;
  let firstError: unknown = null;
  const guard = async (operation: () => Promise<unknown>) => {
    try {
      await operation();
    } catch (error) {
      if (firstError === null) firstError = error;
    }
  };
  const ignoreAlreadyExists = async (operation: () => Promise<unknown>) => {
    try {
      await operation();
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code.endsWith("_ALREADY_EXISTS")
      ) {
        return;
      }
      if (firstError === null) firstError = error;
    }
  };

  if (
    prev.personalInfo.displayName !== next.personalInfo.displayName ||
    prev.personalInfo.handle !== next.personalInfo.handle ||
    prev.personalInfo.bio !== next.personalInfo.bio
  ) {
    await guard(() =>
      apiPatch("/api/v1/me", {
        display_name: next.personalInfo.displayName,
        ...(next.personalInfo.handle
          ? { handle: next.personalInfo.handle.toLowerCase() }
          : {}),
        bio: next.personalInfo.bio,
      }),
    );
  }

  console.log("[diag-sync] persona check", prev.persona.toneStyle !== next.persona.toneStyle);
  if (
    prev.persona.toneStyle !== next.persona.toneStyle ||
    prev.persona.writingNotes !== next.persona.writingNotes ||
    prev.persona.avoidPhrases !== next.persona.avoidPhrases
  ) {
    await guard(() =>
      apiPatch(`${base}/persona`, {
        tone_style: next.persona.toneStyle,
        writing_notes: next.persona.writingNotes,
        avoid_phrases: next.persona.avoidPhrases,
      }),
    );
  }

  if (!sameJson(prev.learningConsent, next.learningConsent)) {
    await guard(() =>
      apiPatch(`${base}/learning/consent`, {
        personal_learning: next.learningConsent.personalLearning,
        collective_learning: next.learningConsent.collectiveLearning,
      }),
    );
  }

  if (!sameJson(prev.notificationPrefs, next.notificationPrefs)) {
    await guard(() =>
      apiPatch(`${base}/notification-preferences`, {
        approval_reminders: next.notificationPrefs.approvalReminders,
        schedule_updates: next.notificationPrefs.scheduleUpdates,
        account_alerts: next.notificationPrefs.accountAlerts,
      }),
    );
  }

  const prevBrandPayload = brandUpdatePayload(prev.brandProfile);
  const nextBrandPayload = brandUpdatePayload(next.brandProfile);
  if (!sameJson(prevBrandPayload, nextBrandPayload)) {
    await guard(() =>
      apiPatch(`${base}/brand-profile`, nextBrandPayload),
    );
  }

  const prevResourceById = new Map(
    prev.brandProfile.referenceResources.map((item) => [item.id, item]),
  );
  for (const item of next.brandProfile.referenceResources) {
    const existing = prevResourceById.get(item.id);
    if (!existing) {
      await ignoreAlreadyExists(() =>
        apiPost(`${base}/brand-profile/resources`, {
          id: item.id,
          label: item.label,
          value: item.value,
        }),
      );
    } else if (existing.label !== item.label || existing.value !== item.value) {
      await guard(() =>
        apiDelete(`${base}/brand-profile/resources/${item.id}`),
      );
      await ignoreAlreadyExists(() =>
        apiPost(`${base}/brand-profile/resources`, {
          id: item.id,
          label: item.label,
          value: item.value,
        }),
      );
    }
  }
  const nextResourceIds = new Set(
    next.brandProfile.referenceResources.map((item) => item.id),
  );
  for (const item of prev.brandProfile.referenceResources) {
    if (!nextResourceIds.has(item.id)) {
      await guard(() =>
        apiDelete(`${base}/brand-profile/resources/${item.id}`),
      );
    }
  }

  const prevExampleById = new Map(
    prev.brandProfile.writingExamples.map((item) => [item.id, item]),
  );
  for (const item of next.brandProfile.writingExamples) {
    const existing = prevExampleById.get(item.id);
    if (!existing) {
      await ignoreAlreadyExists(() =>
        apiPost(`${base}/brand-profile/examples`, {
          id: item.id,
          title: item.title,
          text: item.text,
        }),
      );
    } else if (existing.title !== item.title || existing.text !== item.text) {
      await guard(() =>
        apiDelete(`${base}/brand-profile/examples/${item.id}`),
      );
      await ignoreAlreadyExists(() =>
        apiPost(`${base}/brand-profile/examples`, {
          id: item.id,
          title: item.title,
          text: item.text,
        }),
      );
    }
  }
  const nextExampleIds = new Set(
    next.brandProfile.writingExamples.map((item) => item.id),
  );
  for (const item of prev.brandProfile.writingExamples) {
    if (!nextExampleIds.has(item.id)) {
      await guard(() =>
        apiDelete(`${base}/brand-profile/examples/${item.id}`),
      );
    }
  }

  // Removed suggestions are dismissed server-side. An accepted suggestion
  // also appears as a newly created memory below, so no accept call (and no
  // server-minted memory id) is needed.
  const nextSuggestionIds = new Set(
    next.persona.suggestions.map((item) => item.id),
  );
  for (const suggestion of prev.persona.suggestions) {
    if (!nextSuggestionIds.has(suggestion.id)) {
      await guard(async () => {
        try {
          await apiPost(
            `${base}/persona/suggestions/${suggestion.id}/dismiss`,
          );
        } catch (error) {
          if (!(error instanceof ApiError && error.status === 404)) throw error;
        }
      });
    }
  }

  const prevMemoryById = new Map(prev.memories.map((item) => [item.id, item]));
  for (const memory of next.memories) {
    const existing = prevMemoryById.get(memory.id);
    const payload = {
      category: memory.category,
      text: memory.text,
      source: memory.source,
      confidence: memory.confidence,
      evidence: memory.evidence ?? "",
    };
    if (!existing) {
      await ignoreAlreadyExists(() =>
        apiPost(`${base}/persona/memories`, { id: memory.id, ...payload }),
      );
    } else if (!sameJson(
      {
        category: existing.category,
        text: existing.text,
        source: existing.source,
        confidence: existing.confidence,
        evidence: existing.evidence ?? "",
      },
      payload,
    )) {
      await guard(() =>
        apiPatch(`${base}/persona/memories/${memory.id}`, payload),
      );
    }
  }
  const nextMemoryIds = new Set(next.memories.map((item) => item.id));
  for (const memory of prev.memories) {
    if (!nextMemoryIds.has(memory.id)) {
      await guard(() => apiDelete(`${base}/persona/memories/${memory.id}`));
    }
  }

  const prevPostById = new Map(prev.posts.map((post) => [post.id, post]));
  const nextPostIds = new Set(next.posts.map((post) => post.id));
  for (const post of prev.posts) {
    if (!nextPostIds.has(post.id)) {
      await guard(() => apiDelete(`${base}/posts/${post.id}`));
    }
  }

  for (const post of next.posts) {
    const previous = prevPostById.get(post.id);
    const payload = postPayload(post);
    if (!previous) {
      await ignoreAlreadyExists(() =>
        apiPost(`${base}/posts`, { id: post.id, ...payload }),
      );
    } else if (!sameJson(postPayload(previous), payload)) {
      await guard(() => apiPatch(`${base}/posts/${post.id}`, payload));
    }

    const newlyApproved: PlatformId[] = [];
    const removedApprovals: PlatformId[] = [];
    for (const platformId of post.channels) {
      const before = previous?.platformVersions[platformId];
      const current = post.platformVersions[platformId];
      const textChanged = (before?.text ?? "") !== (current?.text ?? "");
      if (isApproved(current) && !isApproved(before)) {
        newlyApproved.push(platformId);
      } else if (
        isApproved(before) &&
        !isApproved(current) &&
        !textChanged &&
        current
      ) {
        removedApprovals.push(platformId);
      }
    }
    if (
      newlyApproved.length > 1 &&
      newlyApproved.length === post.channels.length
    ) {
      await guard(() =>
        apiPost(`${base}/posts/${post.id}/versions/approve-all`),
      );
    } else {
      for (const platformId of newlyApproved) {
        await ignoreAlreadyExists(() =>
          apiPost(
            `${base}/posts/${post.id}/versions/${FRONTEND_TO_BACKEND_PLATFORM[platformId]}/approve`,
          ),
        );
      }
    }
    for (const platformId of removedApprovals) {
      await guard(() =>
        apiPost(
          `${base}/posts/${post.id}/versions/${FRONTEND_TO_BACKEND_PLATFORM[platformId]}/unapprove`,
        ),
      );
    }

    if (post.scheduledFor && post.scheduledFor !== previous?.scheduledFor) {
      for (const platformId of post.channels) {
        if (isApproved(post.platformVersions[platformId])) {
          await guard(() =>
            apiPost(
              `${base}/posts/${post.id}/versions/${FRONTEND_TO_BACKEND_PLATFORM[platformId]}/schedule`,
              { scheduled_for: post.scheduledFor },
            ),
          );
        }
      }
    } else if (!post.scheduledFor && previous?.scheduledFor) {
      for (const platformId of previous.channels) {
        await guard(() =>
          apiPost(
            `${base}/posts/${post.id}/versions/${FRONTEND_TO_BACKEND_PLATFORM[platformId]}/unschedule`,
          ),
        );
      }
    }
  }

  const prevNotificationById = new Map(
    prev.notifications.map((item) => [item.id, item]),
  );
  for (const item of next.notifications) {
    const existing = prevNotificationById.get(item.id);
    if (item.read && existing && !existing.read) {
      await guard(() =>
        apiPatch(`${base}/notifications/${item.id}/read`),
      );
    }
  }

  if (firstError !== null) throw firstError;
}

export interface WorkspaceSync {
  hydrate: () => Promise<WorkspaceState>;
  enqueue: (next: WorkspaceState) => void;
  flush: () => Promise<void>;
}

export function createWorkspaceSync(callbacks: {
  onError?: (message: string) => void;
}): WorkspaceSync {
  let lastSynced: WorkspaceState | null = null;
  let queue: Promise<void> = Promise.resolve();

  return {
    async hydrate() {
      const state = sanitizeWorkspaceState(
        await fetchWorkspaceStateFromApi(),
      );
      lastSynced = structuredClone(state);
      return state;
    },
    enqueue(next: WorkspaceState) {
      console.log("[diag-sync] enqueue");
      const snapshot = structuredClone(next);
      queue = queue
        .then(async () => {
          if (!lastSynced) {
            lastSynced = snapshot;
            return;
          }
          try {
            await diffAndSync(lastSynced, snapshot);
            lastSynced = snapshot;
          } catch (error) {
            callbacks.onError?.(
              error instanceof ApiError
                ? error.message
                : "Some changes could not be saved yet.",
            );
          }
        })
        .catch(() => undefined);
    },
    async flush() {
      await queue;
    },
  };
}
