"use client";

import {
  Building2,
  ChevronDown,
  FolderGit2,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const SetupDialog = dynamic(
  () => import("@/components/setup-dialog").then((mod) => mod.SetupDialog),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/25 p-3 sm:items-center">
        <div className="h-44 w-full max-w-md rounded-3xl border border-black/[0.08] bg-white p-5 shadow-none">
          <div className="h-2.5 w-2/5 rounded-full bg-black/[0.06]" />
          <div className="mt-3 h-2.5 w-3/4 rounded-full bg-black/[0.06]" />
          <div className="mt-3 h-2.5 w-1/2 rounded-full bg-black/[0.06]" />
        </div>
      </div>
    ),
  },
);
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
  EMPTY_BRAND_PROFILE,
  PERSONA_CATEGORIES,
  PLATFORM_IDS,
  SOURCE_IDS,
  addPersonaMemory,
  deletePersonaMemory,
  resetPersona,
  resetWritingVoice,
  saveBrandProfile,
  saveWritingVoice,
  setConnectionState,
  setLearningConsent,
  updatePersonaMemory,
  type BrandProfile,
  type PersonaCategory,
  type PersonaMemory,
  type PlatformId,
  type SourceId,
  type WritingVoice,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";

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

const BRAND_FIELDS: Array<{
  key: keyof BrandProfile;
  label: string;
  multiline?: boolean;
  rows?: number;
  placeholder: string;
}> = [
  { key: "name", label: "Brand or creator name", placeholder: "Your name or brand" },
  { key: "description", label: "Short description", placeholder: "One or two lines about what you do" },
  { key: "industry", label: "Industry or niche", placeholder: "Software, teaching, fitness..." },
  { key: "audience", label: "Target audience", placeholder: "Who you write for" },
  { key: "mission", label: "Brand mission and objectives", multiline: true, rows: 2, placeholder: "What you are building toward" },
  { key: "communicationStyle", label: "Preferred communication style", placeholder: "How you like to sound, in your words" },
  { key: "preferredTone", label: "Preferred tone", placeholder: "Calm, direct, warm..." },
  { key: "writingPreferences", label: "Writing preferences", multiline: true, rows: 2, placeholder: "Sentence style, formatting habits..." },
  { key: "contentThemes", label: "Content themes", placeholder: "Topics you return to" },
  { key: "callsToAction", label: "Preferred calls to action", placeholder: "What you usually invite readers to do" },
  { key: "avoidWords", label: "Words and expressions to avoid", multiline: true, rows: 2, placeholder: "Phrases that never sound like you" },
  { key: "instructions", label: "Additional instructions", multiline: true, rows: 2, placeholder: "Anything else PostKore should remember" },
];

function formatMemoryDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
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
  const [showEvidence, setShowEvidence] = useState(false);

  function save() {
    if (!text.trim()) return;
    updatePersonaMemory(memory.id, { text: text.trim() });
    setIsEditing(false);
  }

  return (
    <li className="rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 shadow-none">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-surface-accent px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary">
          {memory.category}
        </span>
        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground capitalize">
          {memory.sourceType}
        </span>
        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground capitalize">
          {memory.confidence} confidence
        </span>
        {!memory.confirmed && memory.sourceType !== "explicit" && (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-amber-800">
            Needs confirmation
          </span>
        )}
        <span className="ml-auto text-[11px] whitespace-nowrap text-muted-foreground">
          Updated {formatMemoryDate(memory.updatedAt)}
        </span>
      </div>

      {isEditing ? (
        <div className="mt-2">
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
        <p className="mt-1.5 text-sm leading-snug">{memory.text}</p>
      )}

      {showEvidence && (
        <div className="mt-2 rounded-lg bg-surface-muted px-3 py-2 text-xs leading-snug text-muted-foreground">
          <p>
            Source: {memory.sourceType} · Confidence: {memory.confidence} ·
            Confirmed: {memory.confirmed ? "yes" : "no"}
          </p>
          <p className="mt-0.5">
            Created {formatMemoryDate(memory.createdAt)} · Updated{" "}
            {formatMemoryDate(memory.updatedAt)}
          </p>
          {memory.evidence && <p className="mt-0.5">Evidence: {memory.evidence}</p>}
        </div>
      )}

      {!isEditing && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {!memory.confirmed && memory.sourceType !== "explicit" && (
            <button
              type="button"
              onClick={() => updatePersonaMemory(memory.id, { confirmed: true })}
              className="inline-flex h-7 cursor-pointer items-center rounded-full bg-surface-accent px-2.5 text-[11px] font-semibold whitespace-nowrap text-primary shadow-none transition-colors hover:bg-primary/15"
            >
              Confirm memory
            </button>
          )}
          <button
            type="button"
            aria-expanded={showEvidence}
            onClick={() => setShowEvidence((open) => !open)}
            className="cursor-pointer text-xs font-medium whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
          >
            {showEvidence ? "Hide source" : "View source"}
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="cursor-pointer text-xs font-medium whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
          >
            Edit
          </button>
          {confirmingDelete ? (
            <>
              <span className="text-xs font-medium text-[#B42332]">Delete this memory?</span>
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

const inputClassName =
  "w-full rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm";

const connectPillClassName =
  "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3.5 text-xs font-semibold whitespace-nowrap text-gray-900 shadow-none transition hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700 active:scale-[0.98]";

function StatusLine({ connected }: { connected: boolean }) {
  return (
    <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${
          connected ? "bg-emerald-500" : "bg-black/25"
        }`}
      />
      {connected ? "Connected" : "Not connected"}
    </span>
  );
}

function ConnectionDetail({
  connected,
  meta,
}: {
  connected: boolean;
  meta?: { accountLabel?: string; scopes?: string; requiresReconnection?: boolean };
}) {
  if (!connected || !meta) return null;
  if (!meta.accountLabel && !meta.scopes && !meta.requiresReconnection) return null;
  return (
    <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
      {[
        meta.accountLabel,
        meta.scopes ? `Scopes: ${meta.scopes}` : null,
        meta.requiresReconnection ? "Reconnection required" : null,
      ]
        .filter(Boolean)
        .join(" · ")}
    </span>
  );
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

export function ProfileWorkspace({
  username,
  email,
}: {
  username: string | null;
  email: string | null;
}) {
  const state = useWorkspaceState();
  const [setupDialog, setSetupDialog] = useState<{
    title: string;
    body: string;
  } | null>(null);

  const [tone, setTone] = useState("");
  const [notes, setNotes] = useState("");
  const [avoid, setAvoid] = useState("");
  const [voiceLoaded, setVoiceLoaded] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Load the stored voice once the workspace hydrates (local or server).
  useEffect(() => {
    if (voiceLoaded) return;
    const stored: WritingVoice = state.voice;
    if (
      stored.tone || stored.notes || stored.avoid ||
      state.notifications.length > 0 || state.posts.length > 0
    ) {
      setTone(stored.tone);
      setNotes(stored.notes);
      setAvoid(stored.avoid);
      setVoiceLoaded(true);
    }
  }, [state, voiceLoaded]);

  function handleSaveVoice() {
    saveWritingVoice({ tone, notes, avoid });
    setVoiceLoaded(true);
    setSaveNotice("Voice saved.");
  }

  const [brand, setBrand] = useState<BrandProfile>({ ...EMPTY_BRAND_PROFILE });
  const [brandLoaded, setBrandLoaded] = useState(false);
  const [brandNotice, setBrandNotice] = useState<string | null>(null);
  const [memoryCategory, setMemoryCategory] =
    useState<PersonaCategory>("Writing Style");
  const [memoryText, setMemoryText] = useState("");
  const [memoryEvidence, setMemoryEvidence] = useState("");

  useEffect(() => {
    if (brandLoaded) return;
    const stored = state.brandProfile;
    const hasBrand = Object.values(stored).some((value) => value.trim() !== "");
    if (
      hasBrand ||
      state.notifications.length > 0 ||
      state.posts.length > 0
    ) {
      setBrand(stored);
      setBrandLoaded(true);
    }
  }, [state, brandLoaded]);

  // Keep the voice fields in sync while the stored voice is still empty
  // and the user has not typed yet (hydration from local/server store).
  function handleResetVoice() {
    resetPersona();
    setTone("");
    setNotes("");
    setAvoid("");
    setBrand({ ...EMPTY_BRAND_PROFILE });
    setConfirmingReset(false);
    setSaveNotice("Voice memory reset. Posts and drafts were kept.");
  }

  const hasVoice =
    tone.trim() !== "" ||
    notes.trim() !== "" ||
    avoid.trim() !== "" ||
    state.memories.length > 0;
  const hasSavedVoice = hasVoice;
  const connectedSocials = PLATFORM_IDS.filter(
    (id) => state.connections[id],
  ).length;
  const connectedSources = SOURCE_IDS.filter(
    (id) => state.connections[id],
  ).length;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="pt-3 pb-2">
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Account, linked channels, and writing voice.
        </p>
        <nav
          aria-label="Profile sections"
          className="mt-2.5 grid grid-cols-3 gap-1 rounded-2xl border border-black/[0.08] bg-white p-1 shadow-none"
        >
          {(
            [
              { label: "Socials", href: "#socials" },
              { label: "Voice", href: "#voice" },
              { label: "Sources", href: "#sources" },
            ] as const
          ).map((entry) => (
            <Link
              key={entry.href}
              href={entry.href}
              className="rounded-xl px-2 py-1.5 text-center text-xs font-semibold whitespace-nowrap text-foreground/80 shadow-none transition-colors hover:bg-purple-50 hover:text-purple-700"
            >
              {entry.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Account */}
      <section
        data-app-card
        id="connected-accounts"
        aria-label="Account"
        className="mt-3 flex scroll-mt-20 items-center gap-3 rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none"
      >
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-accent text-primary shadow-none"
        >
          {username ? (
            <span className="text-base font-bold">
              {username.charAt(0).toUpperCase()}
            </span>
          ) : (
            <User className="size-5" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">
            {email ? (username ? `@${username}` : email) : "Workspace preview"}
          </h2>
          <p className="truncate text-xs text-muted-foreground">
            {email
              ? `Signed in as ${email}`
              : "Account signup is paused right now."}
          </p>
        </span>
        {email ? (
          <form action="/api/auth/logout" method="post" className="shrink-0">
            <button
              type="submit"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3 text-xs font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
            >
              <LogOut aria-hidden="true" className="size-3.5 shrink-0" />
              Log out
            </button>
          </form>
        ) : (
          <Link
            href="/signup"
            className="inline-flex h-8 shrink-0 items-center rounded-full border border-black/[0.12] bg-white px-3 text-xs font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            Sign up
          </Link>
        )}
      </section>

      {/* Brand identity (docs/12 ADR-029) */}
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
            <Building2
              aria-hidden="true"
              className="size-[17px] shrink-0 text-primary"
            />
            Brand identity
          </h2>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap shadow-none ${
              hasSavedVoice ||
              Object.values(brand).some((value) => value.trim() !== "")
                ? "bg-surface-accent text-primary"
                : "border border-black/[0.08] bg-white text-muted-foreground"
            }`}
          >
            {Object.values(brand).some((value) => value.trim() !== "")
              ? "Saved"
              : "Empty"}
          </span>
        </div>
        <p className="mb-2.5 text-xs text-muted-foreground sm:text-sm">
          Who you are and how PostKore should sound. Every field is
          optional.
        </p>
        <form
          data-app-card
          className="space-y-3.5 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="grid gap-3.5 sm:grid-cols-2">
            {BRAND_FIELDS.map((field) => {
              const inputId = `brand-${field.key}`;
              return (
                <div
                  key={field.key}
                  className={field.multiline ? "sm:col-span-2" : undefined}
                >
                  <label htmlFor={inputId} className="text-sm font-medium">
                    {field.label}
                  </label>
                  {field.multiline ? (
                    <textarea
                      id={inputId}
                      value={brand[field.key]}
                      onChange={(event) =>
                        setBrand((current) => ({
                          ...current,
                          [field.key]: event.target.value,
                        }))
                      }
                      rows={field.rows ?? 2}
                      placeholder={field.placeholder}
                      className={`${inputClassName} mt-1.5 resize-none`}
                    />
                  ) : (
                    <input
                      id={inputId}
                      type="text"
                      value={brand[field.key]}
                      onChange={(event) =>
                        setBrand((current) => ({
                          ...current,
                          [field.key]: event.target.value,
                        }))
                      }
                      placeholder={field.placeholder}
                      className={`${inputClassName} mt-1.5`}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                saveBrandProfile(brand);
                setBrandLoaded(true);
                setBrandNotice("Brand identity saved.");
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              <Save aria-hidden="true" className="size-4 shrink-0" />
              Save brand identity
            </button>
            {brandNotice && (
              <p className="text-sm text-muted-foreground" role="status">
                {brandNotice}
              </p>
            )}
          </div>
        </form>
      </section>

      {/* Socials */}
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
            Social accounts
          </h2>
          <span className="shrink-0 rounded-full border border-black/[0.08] bg-white px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground tabular-nums shadow-none">
            {connectedSocials} of 5 linked
          </span>
        </div>
        <p className="mb-2.5 text-xs text-muted-foreground sm:text-sm">
          Link accounts to auto-publish and sync analytics.
        </p>
        <div
          data-app-card
          className="divide-y divide-black/[0.08] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-none"
        >
          {SOCIAL_ROWS.map((row) => {
            const connected = state.connections[row.id];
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
                  <StatusLine connected={connected} />
                  <ConnectionDetail
                    connected={connected}
                    meta={state.connectionMeta[row.id]}
                  />
                </span>
                {connected ? (
                  <span className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSetupDialog({
                          title: `Manage ${row.name}`,
                          body: `${row.name} is connected. Connection management will appear here once platform setup is configured.`,
                        })
                      }
                      className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full bg-emerald-50 px-3.5 text-xs font-semibold whitespace-nowrap text-emerald-700 shadow-none transition active:scale-[0.98]"
                    >
                      Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => setConnectionState(row.id, false)}
                      aria-label={`Disconnect ${row.name}`}
                      className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3 text-xs font-semibold whitespace-nowrap text-gray-900 shadow-none transition hover:border-primary/50 active:scale-[0.98]"
                    >
                      Disconnect
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setSetupDialog({
                        title: `Connect ${row.name}`,
                        body: `${row.name} posting is not connected in this build yet. Official platform connection setup will appear here once it is configured.`,
                      })
                    }
                    className={connectPillClassName}
                  >
                    Connect
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Writing voice */}
      <section
        aria-labelledby="voice-heading"
        className="mt-5 scroll-mt-20"
        id="voice"
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2
            id="voice-heading"
            className="flex items-center gap-1.5 text-base font-semibold tracking-tight"
          >
            <Sparkles
              aria-hidden="true"
              className="size-[17px] shrink-0 text-primary"
            />
            Writing voice
          </h2>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap shadow-none ${
              hasVoice
                ? "bg-surface-accent text-primary"
                : "border border-black/[0.08] bg-white text-muted-foreground"
            }`}
          >
            {hasVoice ? "Saved" : "Empty"}
          </span>
        </div>
        <p className="mb-2.5 text-xs text-muted-foreground sm:text-sm">
          Shapes future drafts. Resetting never deletes posts, drafts, or
          media.
        </p>

        <form
          data-app-card
          className="space-y-3.5 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none"
          onSubmit={(event) => event.preventDefault()}
        >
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

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleSaveVoice}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              <Save aria-hidden="true" className="size-4 shrink-0" />
              Save voice
            </button>
            {confirmingReset ? (
              <button
                type="button"
                onClick={handleResetVoice}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-[#B42332] px-4 text-sm font-semibold whitespace-nowrap text-white shadow-none"
              >
                Confirm reset
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/[0.12] bg-white px-4 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
              >
                <RotateCcw aria-hidden="true" className="size-4 shrink-0" />
                Reset memory
              </button>
            )}
          </div>
          {confirmingReset && (
            <p className="text-sm font-medium text-[#B42332]">
              Reset Writing Voice, brand identity, and saved memories?
              Posts and drafts stay safe.{" "}
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="cursor-pointer font-semibold whitespace-nowrap underline-offset-4 hover:underline"
              >
                Keep it
              </button>
            </p>
          )}
          {saveNotice && (
            <p className="text-sm text-muted-foreground" role="status">
              {saveNotice}
            </p>
          )}

          <details className="group border-t border-black/[0.08] pt-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
              <span>Memory categories (6)</span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <ul className="mt-2.5 grid grid-cols-2 gap-1.5">
              {PERSONA_CATEGORIES.map((category) => (
                <li
                  key={category}
                  className="rounded-lg bg-surface-muted px-2.5 py-2 text-xs font-medium text-muted-foreground"
                >
                  {category}
                </li>
              ))}
            </ul>
            <form
              className="mt-3 space-y-2.5"
              onSubmit={(event) => event.preventDefault()}
            >
              <div>
                <label htmlFor="memory-category" className="text-sm font-medium">
                  Category
                </label>
                <select
                  id="memory-category"
                  value={memoryCategory}
                  onChange={(event) =>
                    setMemoryCategory(event.target.value as PersonaCategory)
                  }
                  className={`${inputClassName} mt-1.5`}
                >
                  {PERSONA_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="memory-text" className="text-sm font-medium">
                  Memory
                </label>
                <textarea
                  id="memory-text"
                  value={memoryText}
                  onChange={(event) => setMemoryText(event.target.value)}
                  rows={2}
                  placeholder="Write a memory PostKore should keep..."
                  className={`${inputClassName} mt-1.5 resize-none`}
                />
              </div>
              <div>
                <label htmlFor="memory-evidence" className="text-sm font-medium">
                  Evidence <span className="text-muted-foreground">(optional)</span>
                </label>
                <input
                  id="memory-evidence"
                  type="text"
                  value={memoryEvidence}
                  onChange={(event) => setMemoryEvidence(event.target.value)}
                  placeholder="Where this came from, in your words"
                  className={`${inputClassName} mt-1.5`}
                />
              </div>
              <button
                type="button"
                disabled={!memoryText.trim()}
                onClick={() => {
                  addPersonaMemory({
                    category: memoryCategory,
                    text: memoryText.trim(),
                    sourceType: "explicit",
                    confidence: "high",
                    evidence: memoryEvidence.trim() || undefined,
                  });
                  setMemoryText("");
                  setMemoryEvidence("");
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus aria-hidden="true" className="size-4 shrink-0" />
                Add memory
              </button>
            </form>

            <h3 className="mt-4 text-sm font-medium">Saved memories</h3>
            {state.memories.length === 0 ? (
              <p className="mt-1.5 text-sm text-muted-foreground">
                No memories saved yet. Memories you add will appear here
                with their source, confidence, and last updated date.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {state.memories.map((memory) => (
                  <MemoryRow
                    key={memory.id}
                    memory={memory}
                    onDelete={() => deletePersonaMemory(memory.id)}
                  />
                ))}
              </ul>
            )}

            <div className="mt-4 space-y-3 border-t border-black/[0.08] pt-3">
              <h3 className="text-sm font-medium">Learning consent</h3>
              <ConsentSwitch
                label="Personal Learning"
                description="Uses your writing and approved content to improve your Writing Voice. Turning this off stops new learning but keeps saved memories."
                checked={state.learningConsent.personalLearning}
                onChange={(value) =>
                  setLearningConsent("personalLearning", value)
                }
              />
              <ConsentSwitch
                label="Collective Learning"
                description="Uses privacy protected patterns across PostKore to improve shared guidance. Off by default until you opt in."
                checked={state.learningConsent.collectiveLearning}
                onChange={(value) =>
                  setLearningConsent("collectiveLearning", value)
                }
              />
            </div>
            <p className="mt-2.5 text-xs leading-snug text-muted-foreground">
              Automatic learning suggestions will be listed here with
              source, confidence, and last updated date once enabled.
            </p>
          </details>
        </form>
      </section>

      {/* Workspace sources */}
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
            Workspace sources
          </h2>
          <span className="shrink-0 rounded-full border border-black/[0.08] bg-white px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground tabular-nums shadow-none">
            {connectedSources} of 3 linked
          </span>
        </div>
        <p className="mb-2.5 text-xs text-muted-foreground sm:text-sm">
          Optional read-only sources for ideas and media. They never publish
          or edit your projects.
        </p>
        <div
          data-app-card
          className="divide-y divide-black/[0.08] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-none"
        >
          {SOURCE_ROWS.map((row) => {
            const connected = state.connections[row.id];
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
                  <StatusLine connected={connected} />
                  <ConnectionDetail
                    connected={connected}
                    meta={state.connectionMeta[row.id]}
                  />
                </span>
                {connected ? (
                  <span className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSetupDialog({
                          title: `Manage ${row.name}`,
                          body: `${row.name} is connected. Connection management will appear here once source setup is configured.`,
                        })
                      }
                      className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full bg-emerald-50 px-3.5 text-xs font-semibold whitespace-nowrap text-emerald-700 shadow-none transition active:scale-[0.98]"
                    >
                      Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => setConnectionState(row.id, false)}
                      aria-label={`Disconnect ${row.name}`}
                      className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3 text-xs font-semibold whitespace-nowrap text-gray-900 shadow-none transition hover:border-primary/50 active:scale-[0.98]"
                    >
                      Disconnect
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setSetupDialog({
                        title: `Connect ${row.name}`,
                        body: `${row.name} import is not connected in this build yet. Source setup will appear here once it is configured.`,
                      })
                    }
                    className={connectPillClassName}
                  >
                    Connect
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {setupDialog && (
        <SetupDialog
          title={setupDialog.title}
          body={setupDialog.body}
          onClose={() => setSetupDialog(null)}
        />
      )}
    </div>
  );
}
