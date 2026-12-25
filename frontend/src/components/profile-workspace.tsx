"use client";

import {
  ChevronDown,
  FolderGit2,
  LogOut,
  RotateCcw,
  Save,
  Sparkles,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
  PLATFORM_IDS,
  SOURCE_IDS,
  resetWritingVoice,
  saveWritingVoice,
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

const PERSONA_CATEGORIES = [
  "Identity and Background",
  "Writing Style",
  "Content Interests",
  "Preferences and Restrictions",
  "Audience and Goals",
  "Learned Behaviour",
] as const;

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

function SetupDialog({
  title,
  body,
  onClose,
}: {
  title: string;
  body: string;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/25 p-3 sm:items-center"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="notification-pop w-full max-w-md rounded-3xl border border-black/[0.08] bg-white p-5 shadow-none"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {body}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          It stays marked as not connected until a real connection exists.
          Nothing is linked or faked.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 inline-flex h-10 cursor-pointer items-center rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
        >
          Got it
        </button>
      </div>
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

  function handleResetVoice() {
    resetWritingVoice();
    setTone("");
    setNotes("");
    setAvoid("");
    setConfirmingReset(false);
    setSaveNotice("Voice memory reset.");
  }

  const hasVoice =
    tone.trim() !== "" || notes.trim() !== "" || avoid.trim() !== "";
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
                </span>
                {connected ? (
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
              Reset saved voice memory?{" "}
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
                </span>
                {connected ? (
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
