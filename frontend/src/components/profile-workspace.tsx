"use client";

import { FolderGit2, LogOut, RotateCcw, Save, Sparkles, X } from "lucide-react";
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
  resetWritingVoice,
  saveWritingVoice,
  type WritingVoice,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";

const SOCIAL_ROWS = [
  { id: "x", name: "X", note: "Posts and multi-post threads", Icon: XIcon },
  {
    id: "instagram",
    name: "Instagram Professional",
    note: "Business and Creator accounts",
    Icon: InstagramIcon,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    note: "Text, image and link posts",
    Icon: LinkedInIcon,
  },
  {
    id: "facebook",
    name: "Facebook Pages",
    note: "Pages only, not personal profiles",
    Icon: FacebookIcon,
  },
  { id: "threads", name: "Threads", note: "Text sequences and media", Icon: ThreadsIcon },
] as const;

const SOURCE_ROWS = [
  {
    id: "github",
    name: "GitHub",
    note: "Read only ideas from your projects",
    Icon: GitHubIcon,
  },
  {
    id: "gitlab",
    name: "GitLab",
    note: "Read only ideas from your projects",
    Icon: GitLabIcon,
  },
  {
    id: "google-drive",
    name: "Google Drive",
    note: "Import media into your Library",
    Icon: GoogleDriveIcon,
  },
] as const;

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

  return (
    <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Profile
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        Your account, connected socials, writing voice, and workspace
        sources.
      </p>

      {/* Account */}
      <section
        data-app-card
        id="connected-accounts"
        aria-labelledby="account-heading"
        className="mt-5 scroll-mt-20 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none sm:rounded-3xl"
      >
        <h2 id="account-heading" className="text-base font-semibold">
          Account
        </h2>
        {email ? (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              {username ? `@${username}` : "Signed in"} · {email}
            </p>
            <form action="/api/auth/logout" method="post" className="mt-3">
              <button
                type="submit"
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.12] bg-white px-4 text-sm font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
              >
                <LogOut aria-hidden="true" className="size-4 shrink-0" />
                Log out
              </button>
            </form>
          </>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Account signup paused.{" "}
            <Link
              href="/signup"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Go to sign up
            </Link>{" "}
            to return when it is ready.
          </p>
        )}
      </section>

      {/* Socials */}
      <section aria-labelledby="socials-heading" className="mt-6 scroll-mt-20" id="socials">
        <h2 id="socials-heading" className="text-base font-semibold tracking-tight">
          Social accounts
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Connect a channel before PostKore can plan posts for it.
        </p>
        <ul className="mt-3 space-y-2" >
          {SOCIAL_ROWS.map((row) => {
            const connected = state.connections[row.id];
            return (
              <li
                key={row.id}
                data-app-card
                className="flex items-center gap-3 rounded-2xl border border-black/[0.08] bg-white px-3.5 py-3 shadow-none"
              >
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-muted"
                >
                  <row.Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {row.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {row.note}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                    connected
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-surface-muted text-muted-foreground"
                  }`}
                >
                  {connected ? "Connected" : "Not connected"}
                </span>
                {!connected && (
                  <button
                    type="button"
                    onClick={() =>
                      setSetupDialog({
                        title: `Connect ${row.name}`,
                        body: `${row.name} posting is not connected in this build yet. Official platform connection setup will appear here once it is configured.`,
                      })
                    }
                    className="shrink-0 cursor-pointer rounded-full bg-primary px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
                  >
                    Connect
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Writing voice */}
      <section aria-labelledby="voice-heading" className="mt-6 scroll-mt-20" id="voice">
        <h2 id="voice-heading" className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <Sparkles aria-hidden="true" className="size-4 shrink-0 text-primary" />
          Writing voice
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          These notes shape future drafts. You can inspect, edit, or reset
          them any time. Resetting never deletes posts, drafts, or media.
        </p>

        <form
          className="mt-3 space-y-4 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none sm:rounded-3xl"
          data-app-card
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
              className={`${inputClassName} mt-1.5 resize-y`}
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
              className={`${inputClassName} mt-1.5 resize-y`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveVoice}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              <Save aria-hidden="true" className="size-4 shrink-0" />
              Save voice
            </button>
            {confirmingReset ? (
              <>
                <span className="text-sm font-medium text-[#B42332]">
                  Reset saved voice memory?
                </span>
                <button
                  type="button"
                  onClick={handleResetVoice}
                  className="inline-flex h-10 cursor-pointer items-center rounded-full bg-[#B42332] px-4 text-sm font-semibold whitespace-nowrap text-white shadow-none"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="inline-flex h-10 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-4 text-sm font-medium whitespace-nowrap shadow-none"
                >
                  Keep it
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.12] bg-white px-4 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
              >
                <RotateCcw aria-hidden="true" className="size-4 shrink-0" />
                Reset memory
              </button>
            )}
            {saveNotice && (
              <p className="text-sm text-muted-foreground" role="status">
                {saveNotice}
              </p>
            )}
          </div>
          <ul className="flex flex-wrap gap-1.5 pt-1">
            {PERSONA_CATEGORIES.map((category) => (
              <li
                key={category}
                className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-muted-foreground"
              >
                {category}
              </li>
            ))}
          </ul>
        </form>
      </section>

      {/* Workspace sources */}
      <section aria-labelledby="sources-heading" className="mt-6 scroll-mt-20" id="sources">
        <h2 id="sources-heading" className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <FolderGit2 aria-hidden="true" className="size-4 shrink-0 text-primary" />
          Workspace sources
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Optional read only sources for post ideas. They never publish or
          change anything in your projects.
        </p>
        <ul className="mt-3 space-y-2">
          {SOURCE_ROWS.map((row) => {
            const connected = state.connections[row.id];
            return (
              <li
                key={row.id}
                data-app-card
                className="flex items-center gap-3 rounded-2xl border border-black/[0.08] bg-white px-3.5 py-3 shadow-none"
              >
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-muted"
                >
                  <row.Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {row.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {row.note}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                    connected
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-surface-muted text-muted-foreground"
                  }`}
                >
                  {connected ? "Connected" : "Not connected"}
                </span>
                {!connected && (
                  <button
                    type="button"
                    onClick={() =>
                      setSetupDialog({
                        title: `Connect ${row.name}`,
                        body: `${row.name} import is not connected in this build yet. Source setup will appear here once it is configured.`,
                      })
                    }
                    className="shrink-0 cursor-pointer rounded-full bg-primary px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
                  >
                    Connect
                  </button>
                )}
              </li>
            );
          })}
        </ul>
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
