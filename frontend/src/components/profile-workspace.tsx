"use client";

import {
  BookOpen,
  ChevronDown,
  FolderGit2,
  Layers,
  LogOut,
  PenLine,
  Plus,
  RotateCcw,
  Save,
  Settings as SettingsIcon,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  FacebookIcon,
  GitHubIcon,
  GitLabIcon,
  GoogleDriveIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  XIcon,
} from "@/components/platform-icons";
import {
  PERSONA_CATEGORIES,
  PLATFORM_IDS,
  PLATFORM_LABELS,
  SOURCE_IDS,
  acceptSuggestion,
  addPersonaMemory,
  createWorkspaceId,
  deletePersonaMemory,
  dismissSuggestion,
  resetPersona,
  saveBrandProfile,
  saveWritingVoice,
  setConnectionState,
  setLearningConsent,
  updateBrandProfile,
  updatePersonaMemory,
  updatePersonalInfo,
  type BrandProfile,
  type PersonaCategory,
  type PersonaMemory,
  type PlatformId,
  type SourceId,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";
import { SignOutButton } from "@/components/sign-out-button";
import { WORKSPACE_BACKEND } from "@/lib/integration-flags";
import { useSupabaseSessionUser } from "@/lib/supabase/session";

const sheetLoading = (
  <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/25 sm:items-center sm:p-4">
    <div className="h-44 w-full rounded-t-3xl border border-black/[0.08] bg-white p-5 shadow-none sm:h-56 sm:max-w-md sm:rounded-3xl">
      <div className="h-2.5 w-2/5 rounded-full bg-black/[0.06]" />
      <div className="mt-3 h-2.5 w-3/4 rounded-full bg-black/[0.06]" />
      <div className="mt-3 h-2.5 w-1/2 rounded-full bg-black/[0.06]" />
    </div>
  </div>
);

const ConnectionDetailsSheet = dynamic(
  () =>
    import("@/components/profile-sheets").then(
      (mod) => mod.ConnectionDetailsSheet,
    ),
  { ssr: false, loading: () => sheetLoading },
);

const PersonalInfoSheet = dynamic(
  () =>
    import("@/components/profile-sheets").then((mod) => mod.PersonalInfoSheet),
  { ssr: false, loading: () => sheetLoading },
);

const AddMemorySheet = dynamic(
  () =>
    import("@/components/profile-sheets").then((mod) => mod.AddMemorySheet),
  { ssr: false, loading: () => sheetLoading },
);

const ResetPersonaSheet = dynamic(
  () =>
    import("@/components/profile-sheets").then(
      (mod) => mod.ResetPersonaSheet,
    ),
  { ssr: false, loading: () => sheetLoading },
);

const SOCIAL_ROWS: Array<{
  id: PlatformId;
  name: string;
  subline: string;
  Icon: typeof XIcon;
}> = [
  { id: "x", name: "X", subline: "Posts and threads", Icon: XIcon },
  {
    id: "instagram",
    name: "Instagram Pro",
    subline: "Business and Creator",
    Icon: InstagramIcon,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    subline: "Text, images, and links",
    Icon: LinkedInIcon,
  },
  {
    id: "facebook",
    name: "Facebook Pages",
    subline: "Pages only, not personal",
    Icon: FacebookIcon,
  },
  {
    id: "threads",
    name: "Threads",
    subline: "Text, images, and video",
    Icon: ThreadsIcon,
  },
];

const SOURCE_ROWS: Array<{
  id: SourceId;
  name: string;
  subline: string;
  Icon: typeof GitHubIcon;
}> = [
  {
    id: "github",
    name: "GitHub",
    subline: "Read-only repo ideas",
    Icon: GitHubIcon,
  },
  {
    id: "gitlab",
    name: "GitLab",
    subline: "Read-only project ideas",
    Icon: GitLabIcon,
  },
  {
    id: "google-drive",
    name: "Google Drive",
    subline: "Copy media into PostKore",
    Icon: GoogleDriveIcon,
  },
];

const inputClassName =
  "w-full rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm";

const connectPillClassName =
  "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3.5 text-xs font-semibold whitespace-nowrap text-gray-900 shadow-none transition hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700 active:scale-[0.98]";

function formatMemoryDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

function ConsentSwitch({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full shadow-none transition-colors ${
          checked ? "bg-primary" : "bg-black/15"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-none transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

function MemoryRow({
  memory,
  onDelete,
}: {
  memory: PersonaMemory;
  onDelete: () => void;
}) {
  const [text, setText] = useState(memory.text);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function save() {
    if (!text.trim()) return;
    updatePersonaMemory(memory.id, { text: text.trim() });
    setIsEditing(false);
  }

  return (
    <li className="rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 shadow-none">
      {isEditing ? (
        <div>
          <label htmlFor={`memory-text-${memory.id}`} className="sr-only">
            Memory text
          </label>
          <textarea
            id={`memory-text-${memory.id}`}
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={2}
            className="w-full resize-none rounded-xl border border-black/[0.10] bg-white px-3 py-2 text-sm shadow-none outline-none focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25"
          />
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={save}
              className="inline-flex h-8 cursor-pointer items-center rounded-full bg-primary px-3 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              Save memory
            </button>
            <button
              type="button"
              onClick={() => {
                setText(memory.text);
                setIsEditing(false);
              }}
              className="inline-flex h-8 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3 text-xs font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm leading-snug">{memory.text}</p>
      )}
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-surface-accent px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary">
          {memory.category}
        </span>
        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground">
          {memory.source}
        </span>
        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground">
          {memory.confidence}
        </span>
        <span className="text-[11px] whitespace-nowrap text-muted-foreground">
          Last updated {formatMemoryDate(memory.updatedAt)}
        </span>
      </div>
      {memory.evidence && (
        <p className="mt-1 text-xs text-muted-foreground">
          Evidence: {memory.evidence}
        </p>
      )}
      {!isEditing && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="cursor-pointer text-xs font-medium whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
          >
            Edit
          </button>
          {confirmingDelete ? (
            <>
              <span className="text-xs font-medium text-[#B42332]">
                Delete this memory?
              </span>
              <button
                type="button"
                onClick={onDelete}
                className="inline-flex h-7 cursor-pointer items-center rounded-full bg-[#B42332] px-2.5 text-[11px] font-semibold whitespace-nowrap text-white shadow-none"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="cursor-pointer text-xs font-medium whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
              >
                Keep it
              </button>
            </>
          ) : (
            <button
              type="button"
              aria-label="Delete memory"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium whitespace-nowrap text-[#B42332] underline-offset-4 hover:underline"
            >
              <Trash2 aria-hidden="true" className="size-3.5 shrink-0" />
              Delete
            </button>
          )}
        </div>
      )}
    </li>
  );
}

type ConnectionTarget = {
  id: PlatformId | SourceId;
  name: string;
  isSocial: boolean;
};

export function ProfileWorkspace({
  username,
  email,
}: {
  username: string | null;
  email: string | null;
}) {
  const state = useWorkspaceState();
  const { user: sessionUser } = useSupabaseSessionUser();
  const effectiveEmail =
    email ??
    (WORKSPACE_BACKEND === "api" ? (sessionUser?.email ?? null) : null);
  const effectiveUsername =
    username ??
    (WORKSPACE_BACKEND === "api"
      ? sessionUser?.username ?? (state.personalInfo.handle || null)
      : null);
  const [connectionTarget, setConnectionTarget] =
    useState<ConnectionTarget | null>(null);
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);
  const [showAddMemory, setShowAddMemory] = useState(false);
  const [showResetPersona, setShowResetPersona] = useState(false);

  const [tone, setTone] = useState("");
  const [notes, setNotes] = useState("");
  const [avoid, setAvoid] = useState("");
  const [voiceLoaded, setVoiceLoaded] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const [brandDraft, setBrandDraft] = useState<BrandProfile>(state.brandProfile);
  const [brandLoaded, setBrandLoaded] = useState(false);
  const [brandNotice, setBrandNotice] = useState<string | null>(null);
  const [memoryFilter, setMemoryFilter] = useState<PersonaCategory | "all">(
    "all",
  );

  useEffect(() => {
    if (voiceLoaded) return;
    const stored = state.voice;
    const personaVoice = {
      tone: state.persona.toneStyle,
      notes: state.persona.writingNotes,
      avoid: state.persona.avoidPhrases,
    };
    const active = stored.tone || stored.notes || stored.avoid ? stored : personaVoice;
    if (
      active.tone || active.notes || active.avoid ||
      state.notifications.length > 0 || state.posts.length > 0
    ) {
      setTone(active.tone);
      setNotes(active.notes);
      setAvoid(active.avoid);
      setVoiceLoaded(true);
    }
  }, [state, voiceLoaded]);

  useEffect(() => {
    if (brandLoaded) return;
    const stored = state.brandProfile;
    const hasBrand = [
      stored.name, stored.description, stored.brandName, stored.identitySummary,
      stored.brandVoice, stored.targetAudience, stored.preferredTone,
    ].some((value) => value?.trim());
    if (
      hasBrand ||
      (stored.platformPreferences &&
        Object.keys(stored.platformPreferences).length > 0) ||
      stored.referenceResources.length > 0 ||
      stored.writingExamples.length > 0 ||
      state.notifications.length > 0 ||
      state.posts.length > 0
    ) {
      setBrandDraft(stored);
      setBrandLoaded(true);
    }
  }, [state, brandLoaded]);

  function handleSaveVoice() {
    saveWritingVoice({ tone, notes, avoid });
    setVoiceLoaded(true);
    setSaveNotice("Voice saved.");
  }

  function handleResetPersona() {
    resetPersona();
    setTone("");
    setNotes("");
    setAvoid("");
    setShowResetPersona(false);
    setSaveNotice("Persona reset. Posts, drafts, brand profile, and media stay safe.");
  }

  const connectedSocials = PLATFORM_IDS.filter(
    (id) => state.connections[id],
  ).length;
  const connectedSources = SOURCE_IDS.filter(
    (id) => state.connections[id],
  ).length;

  const suggestions = state.persona.suggestions;
  const visibleMemories =
    memoryFilter === "all"
      ? state.memories
      : state.memories.filter((memory) => memory.category === memoryFilter);

  const brand = brandDraft;
  const filledSections =
    Number(brand.brandName.trim() !== "" || brand.name.trim() !== "") +
    Number(brand.identitySummary.trim() !== "" || brand.description.trim() !== "") +
    Number(brand.brandVoice.trim() !== "" || brand.preferredTone.trim() !== "") +
    Number(brand.targetAudience.trim() !== "" || brand.audience.trim() !== "") +
    Number(Object.keys(brand.platformPreferences ?? {}).length > 0) +
    Number(
      brand.referenceResources.length > 0 || brand.writingExamples.length > 0,
    );

  function saveBrand(patch: Partial<BrandProfile>) {
    const next = { ...brand, ...patch };
    setBrandDraft(next);
    saveBrandProfile(next);
    setBrandLoaded(true);
    setBrandNotice("Brand identity saved.");
  }

  function handleConnectionDisconnect() {
    if (!connectionTarget) return;
    setConnectionState(connectionTarget.id, false);
    setConnectionTarget(null);
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="pt-3 pb-2">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
          <Link
            href="/app/settings"
            aria-label="Settings"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3 py-2 text-xs font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            <SettingsIcon aria-hidden="true" className="size-3.5 shrink-0" />
            Settings
          </Link>
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Personal info, AI Persona, brand identity, and connections.
        </p>
        <nav
          aria-label="Profile sections"
          className="mt-2.5 grid grid-cols-4 gap-1 rounded-2xl border border-black/[0.08] bg-white p-1 shadow-none"
        >
          {(
            [
              { label: "Persona", href: "#persona" },
              { label: "Brand", href: "#brand" },
              { label: "Socials", href: "#socials" },
              { label: "Sources", href: "#sources" },
            ] as const
          ).map((entry) => (
            <Link
              key={entry.href}
              href={entry.href}
              className="rounded-xl px-1 py-1.5 text-center text-xs font-semibold whitespace-nowrap text-foreground/80 shadow-none transition-colors hover:bg-purple-50 hover:text-purple-700"
            >
              {entry.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Account / personal information */}
      <section
        data-app-card
        id="account"
        aria-label="Account"
        className="mt-3 flex scroll-mt-20 items-center gap-3 rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none"
      >
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-accent text-primary shadow-none"
        >
          {effectiveUsername ? (
            <span className="text-base font-bold">
              {effectiveUsername.charAt(0).toUpperCase()}
            </span>
          ) : (
            <User className="size-5" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">
            {effectiveEmail
              ? effectiveUsername
                ? `@${effectiveUsername}`
                : effectiveEmail
              : state.personalInfo.displayName.trim()
                ? state.personalInfo.displayName
                : "Workspace preview"}
          </h2>
          <p className="truncate text-xs text-muted-foreground">
            {effectiveEmail
              ? `Signed in as ${effectiveEmail}`
              : "Account signup is paused right now."}
          </p>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowPersonalInfo(true)}
            className="inline-flex h-8 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3 text-xs font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            Edit
          </button>
          {!effectiveEmail && (
            <Link
              href="/signup"
              className="inline-flex h-8 items-center rounded-full border border-black/[0.12] bg-white px-3 text-xs font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
            >
              Sign up
            </Link>
          )}
          {effectiveEmail && (
            <SignOutButton className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3 text-xs font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50">
              <LogOut aria-hidden="true" className="size-3.5 shrink-0" />
              Log out
            </SignOutButton>
          )}
        </span>
      </section>

      {/* AI Persona */}
      <section
        aria-labelledby="persona-heading"
        className="mt-5 scroll-mt-20"
        id="persona"
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2
            id="persona-heading"
            className="flex items-center gap-1.5 text-base font-semibold tracking-tight"
          >
            <Sparkles
              aria-hidden="true"
              className="size-[17px] shrink-0 text-primary"
            />
            AI Persona
          </h2>
          <span className="shrink-0 rounded-full bg-surface-accent px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary shadow-none tabular-nums">
            {state.memories.length} memories
          </span>
        </div>
        <p className="mb-2.5 text-xs text-muted-foreground sm:text-sm">
          Inspect, edit, or reset what PostKore remembers. Resetting never
          deletes posts, drafts, or media.
        </p>

        <div
          data-app-card
          className="space-y-4 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none"
        >
          <ConsentSwitch
            label="Automatic Personal Learning"
            description="Only personal learning is controlled here. Collective learning is in Settings."
            checked={state.learningConsent.personalLearning}
            onChange={(value) => setLearningConsent("personalLearning", value)}
          />
          <Link
            href="/app/settings#privacy"
            className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
          >
            Privacy and learning consent in Settings
          </Link>

          <div className="rounded-xl border border-black/[0.08] bg-surface-muted/60 px-3.5 py-3">
            <h3 className="text-sm font-medium">
              Suggestions to review ({suggestions.length})
            </h3>
            {suggestions.length === 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">
                No uncertain suggestions to review right now.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {suggestions.map((suggestion) => (
                  <li
                    key={suggestion.id}
                    className="rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 shadow-none"
                  >
                    <p className="text-sm leading-snug">{suggestion.text}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {suggestion.category} · {suggestion.source} ·{" "}
                      {suggestion.confidence} confidence
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => acceptSuggestion(suggestion.id)}
                        className="inline-flex h-8 cursor-pointer items-center rounded-full bg-primary px-3 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
                      >
                        Save as memory
                      </button>
                      <button
                        type="button"
                        onClick={() => dismissSuggestion(suggestion.id)}
                        className="inline-flex h-8 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3 text-xs font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                      >
                        Dismiss
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="voice-tone" className="text-sm font-medium">
                Tone style
              </label>
              <input
                id="voice-tone"
                type="text"
                value={tone}
                onChange={(event) => setTone(event.target.value)}
                placeholder="Calm, direct, warm..."
                className={`${inputClassName} mt-1.5`}
              />
            </div>
            <div>
              <label htmlFor="voice-notes" className="text-sm font-medium">
                Writing notes
              </label>
              <textarea
                id="voice-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={4}
                placeholder="How you like posts to sound..."
                className={`${inputClassName} mt-1.5 resize-none`}
              />
            </div>
            <div>
              <label htmlFor="voice-avoid" className="text-sm font-medium">
                Words or phrases to avoid
              </label>
              <textarea
                id="voice-avoid"
                value={avoid}
                onChange={(event) => setAvoid(event.target.value)}
                rows={2}
                placeholder="Phrases that never sound like you..."
                className={`${inputClassName} mt-1.5 resize-none`}
              />
            </div>
            <button
              type="button"
              onClick={handleSaveVoice}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              <Save aria-hidden="true" className="size-4 shrink-0" />
              Save voice
            </button>
            {saveNotice && (
              <p className="text-sm text-muted-foreground" role="status">
                {saveNotice}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium">
                Saved memories ({state.memories.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowAddMemory(true)}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-black/[0.12] bg-white px-3 text-xs font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
              >
                <Plus aria-hidden="true" className="size-3.5 shrink-0" />
                Add memory
              </button>
            </div>

            <div
              className="mt-2.5 flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="group"
              aria-label="Filter memories by category"
            >
              {(["all", ...PERSONA_CATEGORIES] as const).map((category) => {
                const isActive = memoryFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setMemoryFilter(category)}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-none transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "border border-black/[0.10] bg-white hover:border-primary/40"
                    }`}
                  >
                    {category === "all" ? "All" : category}
                  </button>
                );
              })}
            </div>

            {state.memories.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No saved memories yet. Add preferences here so future
                drafts reflect your style.
              </p>
            ) : visibleMemories.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No memories in this category yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {visibleMemories.map((memory) => (
                  <MemoryRow
                    key={memory.id}
                    memory={memory}
                    onDelete={() => deletePersonaMemory(memory.id)}
                  />
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-black/[0.08] pt-3">
            <p className="text-xs leading-snug text-muted-foreground">
              Resetting clears memories, voice notes, and suggestions.
            </p>
            <button
              type="button"
              onClick={() => setShowResetPersona(true)}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
            >
              <RotateCcw aria-hidden="true" className="size-4 shrink-0" />
              Reset Persona
            </button>
          </div>
        </div>
      </section>

      {/* Brand identity and knowledge library */}
      <section
        aria-labelledby="brand-heading"
        className="mt-5 scroll-mt-20"
        id="brand"
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2
            id="brand-heading"
            className="flex items-center gap-1.5 text-base font-semibold tracking-tight"
          >
            <Layers
              aria-hidden="true"
              className="size-[17px] shrink-0 text-primary"
            />
            Brand identity
          </h2>
          <span className="shrink-0 rounded-full border border-black/[0.08] bg-white px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground tabular-nums shadow-none">
            {filledSections} of 6 set
          </span>
        </div>
        <p className="mb-2.5 text-xs text-muted-foreground sm:text-sm">
          Centralized brand profile and reference library for your
          workspace.
        </p>

        <div
          data-app-card
          className="divide-y divide-black/[0.08] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-none"
        >
          <details className="group px-4 py-3.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-sm font-semibold">
                  Brand identity
                </span>
                <span className="block text-xs text-muted-foreground">
                  Brand name, positioning summary
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="brand-name" className="text-sm font-medium">
                  Brand name
                </label>
                <input
                  id="brand-name"
                  type="text"
                  value={brand.brandName || brand.name}
                  onChange={(event) =>
                    setBrandDraft((current) => ({
                      ...current,
                      brandName: event.target.value,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Your brand or creator name"
                  className={`${inputClassName} mt-1.5`}
                />
              </div>
              <div>
                <label htmlFor="brand-summary" className="text-sm font-medium">
                  Positioning summary
                </label>
                <textarea
                  id="brand-summary"
                  value={brand.identitySummary || brand.description}
                  onChange={(event) =>
                    setBrandDraft((current) => ({
                      ...current,
                      identitySummary: event.target.value,
                      description: event.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="Who you are and what you do, in one or two lines"
                  className={`${inputClassName} mt-1.5 resize-none`}
                />
              </div>
              <BrandSaveButton
                onSave={() => saveBrand(brandDraft)}
                notice={brandNotice}
              />
            </div>
          </details>

          <details className="group px-4 py-3.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-sm font-semibold">Brand voice</span>
                <span className="block text-xs text-muted-foreground">
                  Brand voice guidelines
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="brand-voice-guidelines" className="text-sm font-medium">
                  Brand voice guidelines
                </label>
                <textarea
                  id="brand-voice-guidelines"
                  value={brand.brandVoice}
                  onChange={(event) =>
                    setBrandDraft((current) => ({
                      ...current,
                      brandVoice: event.target.value,
                    }))
                  }
                  rows={4}
                  placeholder="How your brand sounds across every post..."
                  className={`${inputClassName} mt-1.5 resize-none`}
                />
              </div>
              <BrandSaveButton
                onSave={() => saveBrand(brandDraft)}
                notice={brandNotice}
              />
            </div>
          </details>

          <details className="group px-4 py-3.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-sm font-semibold">
                  Target audience
                </span>
                <span className="block text-xs text-muted-foreground">
                  Who your content serves
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="brand-audience" className="text-sm font-medium">
                  Target audience
                </label>
                <textarea
                  id="brand-audience"
                  value={brand.targetAudience || brand.audience}
                  onChange={(event) =>
                    setBrandDraft((current) => ({
                      ...current,
                      targetAudience: event.target.value,
                      audience: event.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="Who you write for and what they need"
                  className={`${inputClassName} mt-1.5 resize-none`}
                />
              </div>
              <BrandSaveButton
                onSave={() => saveBrand(brandDraft)}
                notice={brandNotice}
              />
            </div>
          </details>

          <details className="group px-4 py-3.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-sm font-semibold">
                  Platform-specific preferences
                </span>
                <span className="block text-xs text-muted-foreground">
                  Short guidance per platform
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="mt-3 space-y-3">
              {PLATFORM_IDS.map((id) => {
                const Icon = {
                  x: XIcon,
                  instagram: InstagramIcon,
                  linkedin: LinkedInIcon,
                  facebook: FacebookIcon,
                  threads: ThreadsIcon,
                }[id];
                const inputId = `brand-pref-${id}`;
                return (
                  <div key={id} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 grid size-8 shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white shadow-none"
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <label htmlFor={inputId} className="text-sm font-medium">
                        {id === "instagram"
                          ? "Instagram Pro"
                          : PLATFORM_LABELS[id]}
                      </label>
                      <input
                        id={inputId}
                        type="text"
                        value={brand.platformPreferences[id] ?? ""}
                        onChange={(event) =>
                          setBrandDraft((current) => ({
                            ...current,
                            platformPreferences: {
                              ...current.platformPreferences,
                              [id]: event.target.value,
                            },
                          }))
                        }
                        placeholder={
                          id === "x"
                            ? "Concise, discussion oriented"
                            : id === "linkedin"
                              ? "Professional and insight driven"
                              : id === "instagram"
                                ? "Visual first captions"
                                : id === "facebook"
                                  ? "Community oriented"
                                  : "Conversational"
                        }
                        className={`${inputClassName} mt-1.5`}
                      />
                    </div>
                  </div>
                );
              })}
              <BrandSaveButton
                onSave={() => saveBrand(brandDraft)}
                notice={brandNotice}
              />
            </div>
          </details>

          <details className="group px-4 py-3.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-sm font-semibold">
                  Reference resources ({brand.referenceResources.length})
                </span>
                <span className="block text-xs text-muted-foreground">
                  Saved reference links or notes
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <ReferenceResourcesEditor
              resources={brand.referenceResources}
              onSave={(resources) =>
                saveBrand({ ...brandDraft, referenceResources: resources })
              }
            />
          </details>

          <details className="group px-4 py-3.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-sm font-semibold">
                  Writing examples ({brand.writingExamples.length})
                </span>
                <span className="block text-xs text-muted-foreground">
                  Sample posts in your voice
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <WritingExamplesEditor
              examples={brand.writingExamples}
              onSave={(examples) =>
                saveBrand({ ...brandDraft, writingExamples: examples })
              }
            />
          </details>
        </div>
      </section>

      {/* Social publishing accounts */}
      <section
        aria-labelledby="socials-heading"
        className="mt-5 scroll-mt-20"
        id="socials"
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2
            id="socials-heading"
            className="text-base font-semibold tracking-tight"
          >
            Social publishing accounts
          </h2>
          <span className="shrink-0 rounded-full border border-black/[0.08] bg-white px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground tabular-nums shadow-none">
            {connectedSocials} of 5 linked
          </span>
        </div>
        <p className="mb-2.5 text-xs text-muted-foreground sm:text-sm">
          Publishing destinations. Link accounts to auto-publish and sync
          analytics.
        </p>
        <div
          data-app-card
          className="divide-y divide-black/[0.08] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-none"
        >
          {SOCIAL_ROWS.map((row) => {
            const connected = state.connections[row.id];
            const meta = state.connectionMeta[row.id];
            return (
              <div key={row.id} className="flex items-center gap-3 px-3.5 py-3">
                <span
                  aria-hidden="true"
                  className="grid size-[38px] shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white shadow-none"
                >
                  <row.Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-gray-900">
                    {row.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {row.subline}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span
                      aria-hidden="true"
                      className={`size-1.5 shrink-0 rounded-full ${
                        connected
                          ? meta?.requiresReconnection
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                          : "bg-black/25"
                      }`}
                    />
                    {connected
                      ? meta?.requiresReconnection
                        ? "Reconnect required"
                        : "Connected"
                      : "Not connected"}
                  </span>
                  {connected && meta?.accountLabel && (
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {meta.accountLabel}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setConnectionTarget({
                      id: row.id,
                      name: row.name,
                      isSocial: true,
                    })
                  }
                  className={
                    connected
                      ? "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full bg-emerald-50 px-3.5 text-xs font-semibold whitespace-nowrap text-emerald-700 shadow-none transition active:scale-[0.98]"
                      : connectPillClassName
                  }
                >
                  {connected ? "Manage" : "Connect"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Developer and media sources */}
      <section
        aria-labelledby="sources-heading"
        className="mt-5 scroll-mt-20"
        id="sources"
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2
            id="sources-heading"
            className="flex items-center gap-1.5 text-base font-semibold tracking-tight"
          >
            <FolderGit2
              aria-hidden="true"
              className="size-[17px] shrink-0 text-primary"
            />
            Developer &amp; media sources
          </h2>
          <span className="shrink-0 rounded-full border border-black/[0.08] bg-white px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground tabular-nums shadow-none">
            {connectedSources} of 3 linked
          </span>
        </div>
        <p className="mb-2.5 text-xs text-muted-foreground sm:text-sm">
          Not publishing destinations. Read-only idea sources and media
          import only.
        </p>
        <div
          data-app-card
          className="divide-y divide-black/[0.08] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-none"
        >
          {SOURCE_ROWS.map((row) => {
            const connected = state.connections[row.id];
            const meta = state.connectionMeta[row.id];
            return (
              <div key={row.id} className="flex items-center gap-3 px-3.5 py-3">
                <span
                  aria-hidden="true"
                  className="grid size-[38px] shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white shadow-none"
                >
                  <row.Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-gray-900">
                    {row.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {row.subline}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span
                      aria-hidden="true"
                      className={`size-1.5 shrink-0 rounded-full ${
                        connected
                          ? meta?.requiresReconnection
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                          : "bg-black/25"
                      }`}
                    />
                    {connected
                      ? meta?.requiresReconnection
                        ? "Reconnect required"
                        : "Connected"
                      : "Not connected"}
                  </span>
                  {connected && meta?.accountLabel && (
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {meta.accountLabel}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setConnectionTarget({
                      id: row.id,
                      name: row.name,
                      isSocial: false,
                    })
                  }
                  className={
                    connected
                      ? "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full bg-emerald-50 px-3.5 text-xs font-semibold whitespace-nowrap text-emerald-700 shadow-none transition active:scale-[0.98]"
                      : connectPillClassName
                  }
                >
                  {connected ? "Manage" : "Connect"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {connectionTarget && (
        <ConnectionDetailsSheet
          platformName={connectionTarget.name}
          connected={state.connections[connectionTarget.id]}
          accountLabel={
            state.connectionMeta[connectionTarget.id]?.accountLabel
          }
          scopes={state.connectionMeta[connectionTarget.id]?.scopes}
          requiresReconnection={
            state.connectionMeta[connectionTarget.id]
              ?.requiresReconnection
          }
          setupNotice={
            connectionTarget.isSocial
              ? "Live connecting needs official OAuth credentials for this platform. Nothing is linked or faked until then."
              : "Live source setup needs official credentials for this source. Nothing is linked or faked until then."
          }
          onClose={() => setConnectionTarget(null)}
          onDisconnect={
            state.connections[connectionTarget.id]
              ? handleConnectionDisconnect
              : undefined
          }
        />
      )}

      {showPersonalInfo && (
        <PersonalInfoSheet
          initial={state.personalInfo}
          onClose={() => setShowPersonalInfo(false)}
          onSave={(info) =>
            updatePersonalInfo({
              displayName: info.displayName,
              handle: info.handle,
              bio: info.bio,
              updatedAt: state.personalInfo.updatedAt,
            })
          }
        />
      )}

      {showAddMemory && (
        <AddMemorySheet
          onClose={() => setShowAddMemory(false)}
          onSave={({ category, text, evidence }) =>
            addPersonaMemory({
              category: category as PersonaCategory,
              text,
              source: "user_added",
              confidence: "Confirmed",
              evidence,
            })
          }
        />
      )}

      {showResetPersona && (
        <ResetPersonaSheet
          onClose={() => setShowResetPersona(false)}
          onConfirm={handleResetPersona}
        />
      )}
    </div>
  );
}

function BrandSaveButton({
  onSave,
  notice,
}: {
  onSave: () => void;
  notice: string | null;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={onSave}
        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
      >
        <Save aria-hidden="true" className="size-4 shrink-0" />
        Save
      </button>
      {notice && (
        <p className="text-xs text-muted-foreground" role="status">
          {notice}
        </p>
      )}
    </div>
  );
}

function ReferenceResourcesEditor({
  resources,
  onSave,
}: {
  resources: BrandProfile["referenceResources"];
  onSave: (resources: BrandProfile["referenceResources"]) => void;
}) {
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  return (
    <div className="mt-3 space-y-3">
      {resources.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No reference resources saved yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {resources.map((resource) => (
            <li
              key={resource.id}
              className="flex items-center gap-2 rounded-xl border border-black/[0.08] bg-white px-3 py-2 shadow-none"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {resource.label}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {resource.value}
                </span>
              </span>
              {removingId === resource.id ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onSave(resources.filter((entry) => entry.id !== resource.id))
                    }
                    className="shrink-0 cursor-pointer rounded-full bg-[#B42332] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white shadow-none"
                  >
                    Confirm remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemovingId(null)}
                    className="cursor-pointer text-[11px] font-medium whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
                  >
                    Keep it
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setRemovingId(resource.id)}
                  className="shrink-0 cursor-pointer text-xs font-medium whitespace-nowrap text-[#B42332] underline-offset-4 hover:underline"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-2">
        <div>
          <label htmlFor="resource-label" className="text-sm font-medium">
            Label
          </label>
          <input
            id="resource-label"
            type="text"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Brand guidelines"
            className={`${inputClassName} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor="resource-value" className="text-sm font-medium">
            Link or note
          </label>
          <input
            id="resource-value"
            type="text"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Paste a link or short note"
            className={`${inputClassName} mt-1.5`}
          />
        </div>
        <button
          type="button"
          disabled={!label.trim() || !value.trim()}
          onClick={() => {
            onSave([
              ...resources,
              {
                id: createWorkspaceId(),
                label: label.trim(),
                value: value.trim(),
                addedAt: new Date().toISOString(),
              },
            ]);
            setLabel("");
            setValue("");
          }}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus aria-hidden="true" className="size-4 shrink-0" />
          Add resource
        </button>
      </div>
    </div>
  );
}

function WritingExamplesEditor({
  examples,
  onSave,
}: {
  examples: BrandProfile["writingExamples"];
  onSave: (examples: BrandProfile["writingExamples"]) => void;
}) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  return (
    <div className="mt-3 space-y-3">
      {examples.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No writing examples saved yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {examples.map((example) => (
            <li
              key={example.id}
              className="rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 shadow-none"
            >
              <p className="text-sm font-medium">{example.title}</p>
              <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-muted-foreground">
                {example.text}
              </p>
              {removingId === example.id ? (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs font-medium text-[#B42332]">
                    Remove this example?
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onSave(examples.filter((entry) => entry.id !== example.id))
                    }
                    className="cursor-pointer rounded-full bg-[#B42332] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white shadow-none"
                  >
                    Confirm remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemovingId(null)}
                    className="cursor-pointer text-[11px] font-medium whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
                  >
                    Keep it
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setRemovingId(example.id)}
                  className="mt-1.5 cursor-pointer text-xs font-medium whitespace-nowrap text-[#B42332] underline-offset-4 hover:underline"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-2">
        <div>
          <label htmlFor="example-title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="example-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Example post you like"
            className={`${inputClassName} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor="example-text" className="text-sm font-medium">
            Example text
          </label>
          <textarea
            id="example-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={3}
            placeholder="Paste a sample post in your voice..."
            className={`${inputClassName} mt-1.5 resize-none`}
          />
        </div>
        <button
          type="button"
          disabled={!title.trim() || !text.trim()}
          onClick={() => {
            onSave([
              ...examples,
              {
                id: createWorkspaceId(),
                title: title.trim(),
                text: text.trim(),
                addedAt: new Date().toISOString(),
              },
            ]);
            setTitle("");
            setText("");
          }}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus aria-hidden="true" className="size-4 shrink-0" />
          Add example
        </button>
      </div>
    </div>
  );
}
