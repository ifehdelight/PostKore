"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  FileText,
  Image as ImageIcon,
  PenLine,
  Plus,
  RotateCcw,
  Save,
  ChevronDown,
  ImagePlus,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { shakeElement } from "@/components/auth-form";
import {
  addNotification,
  createWorkspaceId,
  isPlatformVersionApproved,
  localDateKey,
  PLATFORM_IDS,
  PLATFORM_LABELS,
  PLATFORM_LIMITS,
  savePost,
  setPlatformVersionApproved,
  type MediaAsset,
  type PlatformId,
  type PlatformVersion,
  type PostStatus,
  type PostWorkflow,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  XIcon,
} from "@/components/platform-icons";

const PLATFORM_ICONS: Record<PlatformId, typeof XIcon> = {
  x: XIcon,
  instagram: InstagramIcon,
  linkedin: LinkedInIcon,
  facebook: FacebookIcon,
  threads: ThreadsIcon,
};

function platformDisplayName(id: PlatformId): string {
  return id === "instagram" ? "Instagram Pro" : PLATFORM_LABELS[id];
}

const WORKFLOWS: Array<{
  id: PostWorkflow;
  label: string;
  hint: string;
  inputLabel: string;
  placeholder: string;
  aiLabel: string;
  heading: string;
}> = [
  {
    id: "create_for_me",
    label: "Create for me",
    hint: "Idea to draft",
    inputLabel: "Topic or idea",
    placeholder: "What do you want to post about?",
    aiLabel: "Generate draft",
    heading: "Write a post",
  },
  {
    id: "help_me_write",
    label: "Help me write",
    hint: "Improve a draft",
    inputLabel: "Your draft",
    placeholder: "Paste or write your draft here...",
    aiLabel: "Improve draft",
    heading: "Help me write",
  },
  {
    id: "work_with_ideas",
    label: "Work with my ideas",
    hint: "Rough thoughts",
    inputLabel: "Rough notes or thoughts",
    placeholder: "Drop raw bullets, thoughts, or a link...",
    aiLabel: "Shape ideas",
    heading: "From a note or link",
  },
];

const HELP_CHIPS = [
  "Grammar correction",
  "Clarity improvement",
  "Opening or hook improvement",
  "Tone adjustment",
  "Improving readability and flow",
  "Expanding or shortening",
  "Completing an unfinished thought",
  "Organising paragraphs or ideas",
] as const;


const inputClassName =
  "w-full rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function todayKeyLocal(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

function formatTargetDate(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(year, month - 1, day));
}

function deriveTitle(originalText: string): string {
  const firstLine = originalText.trim().split("\n")[0]?.trim() ?? "";
  return firstLine.slice(0, 80);
}

function emptyVersion(text: string): PlatformVersion {
  return {
    text,
    updatedAt: new Date().toISOString(),
    approvedAt: null,
    approvedTextSnapshot: null,
  };
}

export function PostComposer({
  initialWorkflow,
  idea,
  draftId,
  targetDate,
}: {
  initialWorkflow: PostWorkflow;
  idea: string | null;
  draftId: string | null;
  targetDate: string | null;
}) {
  const router = useRouter();
  const state = useWorkspaceState();
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadedDraftRef = useRef(false);

  const [workflow, setWorkflow] = useState<PostWorkflow>(initialWorkflow);
  const [originalText, setOriginalText] = useState(idea ?? "");
  const [sourceText, setSourceText] = useState<string | undefined>(undefined);
  const [audienceOrGoal, setAudienceOrGoal] = useState("");
  const [toneOrFormat, setToneOrFormat] = useState("");
  const [useVoice, setUseVoice] = useState(true);
  const [channels, setChannels] = useState<PlatformId[]>([]);
  const [versions, setVersions] = useState<
    Partial<Record<PlatformId, PlatformVersion>>
  >({});
  const [activePlatform, setActivePlatform] = useState<PlatformId | null>(null);
  const [viewMode, setViewMode] = useState<"edit" | "preview" | "compare">("edit");
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [editedSinceApproval, setEditedSinceApproval] = useState<Set<PlatformId>>(
    new Set(),
  );
  const [postId, setPostId] = useState<string | null>(draftId);
  const [existingStatus, setExistingStatus] = useState<PostStatus | null>(null);
  const [targetDateKey, setTargetDateKey] = useState<string | null>(targetDate);
  const [textError, setTextError] = useState<string | undefined>(undefined);
  const [channelError, setChannelError] = useState<string | undefined>(undefined);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [barHint, setBarHint] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [scheduleError, setScheduleError] = useState<string | undefined>(undefined);
  const [scheduledDone, setScheduledDone] = useState<{
    dateKey: string;
    label: string;
  } | null>(null);

  const hasVoice =
    state.voice.tone.trim() !== "" ||
    state.voice.notes.trim() !== "" ||
    state.voice.avoid.trim() !== "";

  // Editing an existing draft: load it into the composer once available.
  useEffect(() => {
    if (!draftId || loadedDraftRef.current) return;
    const post = state.posts.find((entry) => entry.id === draftId);
    if (!post) return;
    loadedDraftRef.current = true;
    setOriginalText(post.originalText);
    setSourceText(post.sourceText);
    setAudienceOrGoal(post.audienceOrGoal ?? "");
    setToneOrFormat(post.toneOrFormat ?? "");
    setUseVoice(post.useWritingVoice ?? true);
    setWorkflow(post.workflow ?? "help_me_write");
    setChannels(post.channels);
    setVersions(post.platformVersions);
    setActivePlatform(post.channels[0] ?? null);
    setMediaAssets(post.mediaAssets ?? []);
    setExistingStatus(post.status);
    setPostId(post.id);
  }, [draftId, state.posts]);

  const workflowConfig =
    WORKFLOWS.find((entry) => entry.id === workflow) ?? WORKFLOWS[0];

  function toggleChannel(id: PlatformId) {
    setChannelError(undefined);
    setBarHint(null);
    setChannels((current) => {
      const selected = current.includes(id);
      const next = selected
        ? current.filter((channel) => channel !== id)
        : [...current, id];
      if (!selected) {
        setVersions((currentVersions) => ({
          ...currentVersions,
          [id]: currentVersions[id] ?? emptyVersion(originalText),
        }));
        setActivePlatform(id);
      } else if (activePlatform === id) {
        setActivePlatform(next[0] ?? null);
      }
      return next;
    });
  }

  function editVersion(id: PlatformId, text: string) {
    setVersions((current) => {
      const version = current[id] ?? emptyVersion("");
      const wasApproved =
        version.approvedAt != null && version.approvedTextSnapshot === version.text;
      const next: PlatformVersion = {
        ...version,
        text,
        updatedAt: new Date().toISOString(),
        // Editing an approved version immediately clears its approval.
        approvedAt: wasApproved && version.approvedTextSnapshot !== text ? null : version.approvedAt,
        approvedTextSnapshot:
          wasApproved && version.approvedTextSnapshot !== text
            ? null
            : version.approvedTextSnapshot,
      };
      if (wasApproved && version.approvedTextSnapshot !== text) {
        setEditedSinceApproval((flags) => new Set(flags).add(id));
      }
      return { ...current, [id]: next };
    });
  }

  function approvedNow(id: PlatformId): boolean {
    const version = versions[id];
    return isPlatformVersionApproved(version);
  }

  const approvedChannels = channels.filter(approvedNow);
  const statusPill =
    existingStatus === "scheduled"
      ? "Scheduled in PostKore"
      : channels.length > 0 && approvedChannels.length === channels.length
        ? "Approved"
        : existingStatus === "pending_approval"
          ? "Needs review"
          : "Draft";

  function validateText(): boolean {
    const nextTextError = originalText.trim()
      ? undefined
      : "Write your original draft first.";
    setTextError(nextTextError);
    return !nextTextError;
  }

  function persistDraft(status: PostStatus, scheduledFor?: string | null) {
    const platformVersions: Partial<Record<PlatformId, PlatformVersion>> = {};
    for (const id of channels) {
      platformVersions[id] = versions[id] ?? emptyVersion(originalText);
    }
    const saved = savePost({
      id: postId ?? undefined,
      title: deriveTitle(originalText),
      originalText,
      sourceText,
      workflow,
      audienceOrGoal,
      toneOrFormat,
      useWritingVoice: useVoice,
      campaignId: null,
      mediaAssets,
      channels,
      platformVersions,
      status,
      scheduledFor,
    });
    setPostId(saved.id);
    setExistingStatus(saved.status);
    return saved;
  }

  function handleSaveDraft() {
    setBarHint(null);
    if (!validateText()) {
      shakeElement(formRef.current);
      document.getElementById("original-text")?.focus();
      return;
    }
    persistDraft(existingStatus ?? "draft");
    setSaveNotice("Draft saved.");
  }

  function handleApproveVersion() {
    if (!activePlatform || !validateText()) {
      setBarHint("Write your original draft first.");
      return;
    }
    const saved = persistDraft(existingStatus ?? "draft");
    setPlatformVersionApproved(saved.id, activePlatform, true);
    setEditedSinceApproval((flags) => {
      const next = new Set(flags);
      next.delete(activePlatform);
      return next;
    });
    setVersions((current) => {
      const version = current[activePlatform] ?? emptyVersion(originalText);
      return {
        ...current,
        [activePlatform]: {
          ...version,
          approvedAt: new Date().toISOString(),
          approvedTextSnapshot: version.text,
        },
      };
    });
    addNotification({
      title: "Version approved",
      body: `${PLATFORM_LABELS[activePlatform]} version approved`,
      href: `/app/library?tab=drafts&draft=${saved.id}`,
    });
  }

  function handleRemoveApproval() {
    if (!activePlatform) return;
    if (postId) setPlatformVersionApproved(postId, activePlatform, false);
    setVersions((current) => {
      const version = current[activePlatform];
      if (!version) return current;
      return {
        ...current,
        [activePlatform]: {
          ...version,
          approvedAt: null,
          approvedTextSnapshot: null,
        },
      };
    });
  }

  function openSchedule() {
    setBarHint(null);
    if (!validateText()) {
      shakeElement(formRef.current);
      document.getElementById("original-text")?.focus();
      return;
    }
    if (channels.length === 0) {
      setChannelError("Choose at least one platform first.");
      shakeElement(formRef.current);
      return;
    }
    if (approvedChannels.length === 0) {
      setBarHint("Approve at least one platform version first.");
      shakeElement(formRef.current);
      return;
    }
    const dateValue = targetDateKey ?? todayKeyLocal();
    const now = new Date();
    let timeValue = "09:00";
    const [y, m, d] = dateValue.split("-").map(Number);
    const candidate = new Date(y, m - 1, d, 9, 0, 0, 0);
    if (candidate.getTime() <= now.getTime()) {
      const nextHour = new Date(now);
      nextHour.setMinutes(0, 0, 0);
      nextHour.setHours(nextHour.getHours() + 1);
      timeValue = `${pad2(nextHour.getHours())}:00`;
      if (keyOfParts(nextHour) !== dateValue) {
        setScheduleDate(keyOfParts(nextHour));
        setScheduleTime(timeValue);
        setScheduleError(undefined);
        setScheduledDone(null);
        setShowSchedule(true);
        return;
      }
    }
    setScheduleDate(dateValue);
    setScheduleTime(timeValue);
    setScheduleError(undefined);
    setScheduledDone(null);
    setShowSchedule(true);
  }

  function keyOfParts(date: Date): string {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function confirmSchedule() {
    if (!scheduleDate || !scheduleTime) {
      setScheduleError("Pick a date and time to schedule.");
      return;
    }
    const target = new Date(`${scheduleDate}T${scheduleTime}:00`);
    if (Number.isNaN(target.getTime()) || target.getTime() <= Date.now()) {
      setScheduleError("Choose a future date and time.");
      return;
    }
    const iso = target.toISOString();
    persistDraft("scheduled", iso);
    addNotification({
      title: "Scheduled in PostKore",
      body: `${deriveTitle(originalText) || "Your post"} · ${formatTargetDate(scheduleDate)}`,
      href: `/app/calendar?date=${scheduleDate}`,
    });
    setScheduledDone({
      dateKey: scheduleDate,
      label: `${formatTargetDate(scheduleDate)} at ${scheduleTime}`,
    });
  }

  async function handleMediaFiles(files: FileList | null) {
    if (!files) return;
    const assets: MediaAsset[] = [];
    for (const file of Array.from(files).slice(0, 12)) {
      const kind = file.type.startsWith("video/") ? "video" : "image";
      let previewUrl: string | undefined;
      if (kind === "image" && file.size <= 300_000) {
        previewUrl = await new Promise<string | undefined>((resolve) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve(typeof reader.result === "string" ? reader.result : undefined);
          reader.onerror = () => resolve(undefined);
          reader.readAsDataURL(file);
        });
      }
      assets.push({
        id: createWorkspaceId(),
        name: file.name,
        kind,
        mimeType: file.type,
        sizeBytes: file.size,
        previewUrl,
        source: "upload",
      });
    }
    setMediaAssets((current) => [...current, ...assets].slice(0, 12));
  }

  const activeVersion = activePlatform
    ? (versions[activePlatform] ?? emptyVersion(""))
    : null;
  const activeText = activeVersion?.text ?? "";
  const activeLimit = activePlatform ? PLATFORM_LIMITS[activePlatform] : 0;
  const isActiveApproved = activePlatform ? approvedNow(activePlatform) : false;
  const wasEditedSinceApproval = activePlatform
    ? editedSinceApproval.has(activePlatform)
    : false;

  const threadCount =
    activePlatform && activeText
      ? Math.max(
          1,
          Math.ceil(activeText.length / PLATFORM_LIMITS[activePlatform]),
          activeText.split(/\n{2,}/).filter(Boolean).length > 1
            ? activeText.split(/\n{2,}/).filter(Boolean).length
            : 1,
        )
      : 1;

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Slim sticky header */}
      <div className="-mx-3 mb-3 flex h-[52px] items-center justify-between gap-2 border-b border-black/[0.08] bg-white px-3 sm:-mx-4 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={draftId ? "/app/library" : "/app/home"}
            aria-label="Back"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
          <h1 className="truncate text-base font-bold tracking-tight">Create</h1>
        </div>
        <span className="shrink-0 rounded-full bg-surface-accent px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-primary">
          {statusPill}
        </span>
      </div>

      {targetDateKey && (
        <div className="mt-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-medium shadow-none">
            <CalendarDays aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
            Target date: {formatTargetDate(targetDateKey)}
            <button
              type="button"
              aria-label="Remove target date"
              onClick={() => setTargetDateKey(null)}
              className="grid size-4 cursor-pointer place-items-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X aria-hidden="true" className="size-3 shrink-0" />
            </button>
          </span>
        </div>
      )}

      <form
        ref={formRef}
        className="space-y-3"
        noValidate
        onSubmit={(event) => event.preventDefault()}
      >
        {/* Step 1: platforms */}
        <section
          data-app-card
          aria-labelledby="step-platforms"
          className="rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-none sm:rounded-3xl"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="step-platforms"
              className="text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase"
            >
              1. Platforms
            </h2>
            <span className="text-xs text-muted-foreground tabular-nums">
              {channels.length} selected
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {PLATFORM_IDS.map((id) => {
              const selected = channels.includes(id);
              const Icon = PLATFORM_ICONS[id];
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleChannel(id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium shadow-none transition-colors ${
                    selected
                      ? "border-purple-300 bg-purple-50 text-purple-800"
                      : "border-black/10 bg-white text-foreground hover:border-primary/40"
                  }`}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="whitespace-nowrap">
                    {platformDisplayName(id)}
                  </span>
                  {selected && (
                    <Check aria-hidden="true" className="size-3.5 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
          {channelError && (
            <p className="mt-2 text-sm text-[#B42332]">{channelError}</p>
          )}
          {(channels.includes("instagram") || channels.includes("facebook")) && (
            <p className="mt-2 text-xs text-muted-foreground">
              {channels.includes("instagram") &&
                "Instagram Pro requires a Business or Creator account."}
              {channels.includes("instagram") && channels.includes("facebook") && " "}
              {channels.includes("facebook") &&
                "Facebook supports Pages only."}
            </p>
          )}
        </section>

        {/* Step 2: workflow */}
        <section
          data-app-card
          aria-labelledby="step-workflow"
          className="rounded-2xl border border-black/[0.08] bg-white p-1.5 shadow-none sm:rounded-3xl"
        >
          <h2 id="step-workflow" className="sr-only">
            2. Choose workflow
          </h2>
          <div className="grid grid-cols-3 gap-1" role="group" aria-label="Workflow">
            {WORKFLOWS.map((option) => {
              const isActive = workflow === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setWorkflow(option.id)}
                  className={`flex h-full min-h-[54px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-1.5 py-2 text-center not-italic shadow-none transition-colors ${
                    isActive
                      ? "border-primary/40 bg-surface-accent text-primary"
                      : "border-transparent bg-transparent text-foreground hover:bg-black/[0.04]"
                  }`}
                >
                  <span className="block text-[12px] leading-[1.15] font-semibold">
                    {option.label}
                  </span>
                  <span
                    className={`block text-[10.5px] leading-[1.2] ${
                      isActive ? "text-primary/80" : "text-muted-foreground"
                    }`}
                  >
                    {option.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 3: input, options, AI assist, media */}
        <section
          data-app-card
          aria-labelledby="step-input"
          className="space-y-3.5 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none sm:rounded-3xl"
        >
          <h2 id="step-input" className="sr-only">
            3. Your content
          </h2>
          <div>
            <label htmlFor="original-text" className="text-sm font-medium">
              {workflowConfig.inputLabel}
            </label>
            <textarea
              id="original-text"
              value={originalText}
              onChange={(event) => {
                setOriginalText(event.target.value);
                setTextError(undefined);
                setBarHint(null);
              }}
              rows={5}
              placeholder={workflowConfig.placeholder}
              aria-invalid={textError ? true : undefined}
              aria-describedby={textError ? "original-text-error" : "original-text-help"}
              className={`${inputClassName} mt-1.5 min-h-[120px] resize-none`}
            />
            {textError ? (
              <p id="original-text-error" className="mt-1.5 text-sm text-[#B42332]">
                {textError}
              </p>
            ) : (
              <p id="original-text-help" className="mt-1.5 text-xs text-muted-foreground">
                Original text is always saved separately.
              </p>
            )}
          </div>

          {workflow === "help_me_write" && (
            <div
              className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-label="Writing help"
            >
              {HELP_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() =>
                    setAiNotice(
                      "AI editing is not connected yet. Manual edits keep working and never use AI allowance.",
                    )
                  }
                  className="shrink-0 cursor-pointer rounded-full border border-black/[0.12] bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <details
            className="group"
            open={audienceOrGoal.trim() !== "" || toneOrFormat.trim() !== ""}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-black/[0.08] bg-black/[0.025] px-3 py-2.5 text-sm font-medium [&::-webkit-details-marker]:hidden">
              <span>Options (audience, tone, voice)</span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="audience-goal" className="text-sm font-medium">
                  Audience or goal <span className="text-muted-foreground">(optional)</span>
                </label>
                <input
                  id="audience-goal"
                  type="text"
                  value={audienceOrGoal}
                  onChange={(event) => setAudienceOrGoal(event.target.value)}
                  placeholder="Who is this post for?"
                  className={`${inputClassName} mt-1.5`}
                />
              </div>
              <div>
                <label htmlFor="tone-format" className="text-sm font-medium">
                  Tone or format instruction{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </label>
                <input
                  id="tone-format"
                  type="text"
                  value={toneOrFormat}
                  onChange={(event) => setToneOrFormat(event.target.value)}
                  placeholder="Plain spoken, short paragraphs..."
                  className={`${inputClassName} mt-1.5`}
                />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  One-off instructions stay with this post and never change
                  your saved Writing Voice.
                </p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">Use Writing Voice</p>
                  <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                    {hasVoice ? (
                      "Your saved Writing Voice will guide drafts for this post."
                    ) : (
                      <>
                        No Writing Voice saved yet.{" "}
                        <Link
                          href="/app/profile#voice"
                          className="font-semibold text-primary underline-offset-4 hover:underline"
                        >
                          Set up Writing Voice
                        </Link>
                      </>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hasVoice ? useVoice : false}
                  aria-label="Use Writing Voice"
                  disabled={!hasVoice}
                  onClick={() => setUseVoice((current) => !current)}
                  className={`relative h-6 w-11 shrink-0 rounded-full shadow-none transition-colors ${
                    hasVoice && useVoice
                      ? "bg-primary"
                      : "bg-black/15"
                  } ${hasVoice ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-none transition-transform ${
                      hasVoice && useVoice ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </details>

          <div>
            <button
              type="button"
              disabled={channels.length === 0}
              onClick={() =>
                setAiNotice(
                  "AI generation is not connected yet. Your manual edits work immediately and never use AI allowance.",
                )
              }
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-purple-200 bg-purple-50 text-sm font-semibold whitespace-nowrap text-primary shadow-none transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles aria-hidden="true" className="size-4 shrink-0" />
              {workflowConfig.aiLabel}
            </button>
            {channels.length === 0 ? (
              <p className="mt-1.5 text-xs text-muted-foreground">
                Choose at least one platform first.
              </p>
            ) : (
              aiNotice && (
                <p className="mt-1.5 text-xs text-muted-foreground" role="status">
                  {aiNotice}
                </p>
              )
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">Media</span>
              <Link
                href="/app/profile#sources"
                className="text-xs font-medium whitespace-nowrap text-purple-700 underline-offset-4 hover:underline"
              >
                Sources in Profile
              </Link>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="sr-only"
              aria-label="Upload photos or video"
              tabIndex={-1}
              onChange={(event) => {
                void handleMediaFiles(event.target.files);
                event.target.value = "";
              }}
            />
            {mediaAssets.length === 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center gap-3 rounded-xl border-[1.5px] border-dashed border-purple-300 bg-purple-50/45 px-4 py-4 text-left shadow-none transition hover:bg-purple-50 active:scale-[0.99]"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-xl border border-purple-200 bg-white text-primary"
                  >
                    <ImagePlus className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-gray-900">
                      Add photos or video
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Tap to upload from your device
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold whitespace-nowrap shadow-none">
                    Browse
                  </span>
                </button>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Uploaded files only. AI video generation is not included.
                </p>
              </>
            ) : (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {mediaAssets.map((asset) => (
                  <li
                    key={asset.id}
                    className="relative overflow-hidden rounded-xl border border-black/[0.08] bg-surface-muted shadow-none"
                  >
                    {asset.previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={asset.previewUrl}
                        alt={asset.name}
                        className="aspect-square w-full object-cover"
                      />
                    ) : (
                      <span className="flex aspect-square flex-col items-center justify-center gap-1 p-2 text-muted-foreground">
                        {asset.kind === "video" ? (
                          <FileText aria-hidden="true" className="size-5 shrink-0" />
                        ) : (
                          <ImageIcon aria-hidden="true" className="size-5 shrink-0" />
                        )}
                        <span className="w-full truncate text-center text-[10px] font-medium">
                          {asset.name}
                        </span>
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${asset.name}`}
                      onClick={() =>
                        setMediaAssets((current) =>
                          current.filter((entry) => entry.id !== asset.id),
                        )
                      }
                      className="absolute top-1.5 right-1.5 grid size-6 cursor-pointer place-items-center rounded-full border border-black/[0.08] bg-white text-muted-foreground shadow-none transition-colors hover:text-foreground"
                    >
                      <X aria-hidden="true" className="size-3 shrink-0" />
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-[1.5px] border-dashed border-purple-300 bg-purple-50/45 text-xs font-medium text-purple-700 shadow-none transition hover:bg-purple-50 active:scale-[0.99]"
                  >
                    <ImagePlus aria-hidden="true" className="size-5 shrink-0" />
                    Add
                  </button>
                </li>
              </ul>
            )}
          </div>
        </section>

        {/* Step 4: platform versions */}
        {channels.length > 0 && activePlatform && (
          <>
          <h2
            id="step-versions"
            className="text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase"
          >
            3. Review &amp; approve versions
          </h2>
          <section
            data-app-card
            aria-labelledby="step-versions"
            className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-none sm:rounded-3xl"
          >
            <div className="border-b border-black/[0.08] px-3.5 py-2.5">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Platforms">
                {channels.map((id) => {
                  const isActive = id === activePlatform;
                  const versionApproved = approvedNow(id);
                  const edited =
                    editedSinceApproval.has(id) ||
                    (versions[id]?.approvedAt != null &&
                      versions[id]?.approvedTextSnapshot !== versions[id]?.text);
                  const MiniIcon = PLATFORM_ICONS[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActivePlatform(id);
                        setViewMode("edit");
                        setConfirmReset(false);
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "border border-black/[0.12] bg-white hover:border-primary/40"
                      }`}
                    >
                      <MiniIcon className="size-4 shrink-0" />
                      {platformDisplayName(id)}
                      {versionApproved ? (
                        <Check
                          aria-hidden="true"
                          className={`size-3.5 shrink-0 ${
                            isActive ? "text-white" : "text-emerald-600"
                          }`}
                        />
                      ) : edited ? (
                        <span
                          aria-hidden="true"
                          className="size-2 shrink-0 rounded-full bg-amber-500"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
              <div
                role="group"
                aria-label="Version view"
                className="mt-2.5 grid w-full grid-cols-3 gap-1 rounded-xl bg-black/[0.04] p-1 shadow-none"
              >
                {(["edit", "preview", "compare"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={viewMode === option}
                    onClick={() => setViewMode(option)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap capitalize shadow-none transition-colors ${
                      viewMode === option
                        ? "border border-black/[0.08] bg-white font-semibold text-primary"
                        : "border border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4">
              {viewMode === "edit" && (
                <>
                  {wasEditedSinceApproval && (
                    <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                      Edited since approval. Approve this version again
                      before scheduling.
                    </p>
                  )}
                  <label htmlFor="platform-version" className="sr-only">
                    {PLATFORM_LABELS[activePlatform]} version
                  </label>
                  <textarea
                    id="platform-version"
                    value={activeText}
                    onChange={(event) => editVersion(activePlatform, event.target.value)}
                    rows={5}
                    placeholder={`Shape the ${PLATFORM_LABELS[activePlatform]} version...`}
                    className={`${inputClassName} resize-y`}
                  />
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <p
                      className={`text-xs tabular-nums ${
                        activeText.length > activeLimit
                          ? "font-semibold text-[#B42332]"
                          : "text-muted-foreground"
                      }`}
                    >
                      {activeText.length} / {activeLimit.toLocaleString()}
                    </p>
                    {confirmReset ? (
                      <span className="inline-flex items-center gap-2 text-xs">
                        <span className="font-medium">Replace with original?</span>
                        <button
                          type="button"
                          onClick={() => {
                            editVersion(activePlatform, originalText);
                            setConfirmReset(false);
                          }}
                          className="cursor-pointer font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
                        >
                          Reset anyway
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="cursor-pointer font-medium whitespace-nowrap text-muted-foreground underline-offset-4 hover:underline"
                        >
                          Keep edits
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (activeText !== originalText) {
                            setConfirmReset(true);
                          } else {
                            editVersion(activePlatform, originalText);
                          }
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
                      >
                        <RotateCcw aria-hidden="true" className="size-3.5 shrink-0" />
                        Reset to original
                      </button>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["Make this sentence clearer", "Shorten this paragraph"].map(
                      (shortcut) => (
                        <button
                          key={shortcut}
                          type="button"
                          onClick={() =>
                            setAiNotice(
                              "AI editing is not connected yet. Manual edits keep working and never use AI allowance.",
                            )
                          }
                          className="shrink-0 cursor-pointer rounded-full border border-black/[0.12] bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                        >
                          {shortcut}
                        </button>
                      ),
                    )}
                  </div>
                  {aiNotice && viewMode === "edit" && (
                    <p className="mt-2 text-xs text-muted-foreground" role="status">
                      {aiNotice}
                    </p>
                  )}

                  <p className="mt-3 text-xs text-muted-foreground">
                    Manual edits never trigger AI or use AI allowance.
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-black/[0.08] pt-3">
                    {isActiveApproved ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-emerald-700">
                          <Check aria-hidden="true" className="size-3.5 shrink-0" />
                          Approved
                        </span>
                        <button
                          type="button"
                          onClick={handleRemoveApproval}
                          className="inline-flex h-8 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-3 text-xs font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                        >
                          Remove approval
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApproveVersion}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
                      >
                        <Check aria-hidden="true" className="size-4 shrink-0" />
                        Approve {activePlatform === "instagram" ? "Instagram Pro" : PLATFORM_LABELS[activePlatform]} version
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Approval applies strictly to this exact version.
                    Publishing never happens automatically.
                  </p>
                </>
              )}

              {viewMode === "preview" && (
                <div className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-accent text-sm font-bold text-primary"
                    >
                      P
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {activePlatform === "instagram"
                          ? "Instagram Pro"
                          : PLATFORM_LABELS[activePlatform]}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        PostKore preview
                      </span>
                    </span>
                    {threadCount > 1 && (
                      <span className="ml-auto shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground">
                        Thread 1/{threadCount}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-[1.55] whitespace-pre-wrap">
                    {activeText || "Nothing written yet."}
                  </p>
                  {mediaAssets.length > 0 && (
                    <div className="mt-3">
                      {mediaAssets[0].previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaAssets[0].previewUrl}
                          alt=""
                          className="max-h-44 w-full rounded-xl object-cover"
                        />
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                          {mediaAssets[0].kind === "video" ? (
                            <FileText aria-hidden="true" className="size-3.5 shrink-0" />
                          ) : (
                            <ImageIcon aria-hidden="true" className="size-3.5 shrink-0" />
                          )}
                          {mediaAssets[0].name}
                        </span>
                      )}
                      {activePlatform === "instagram" &&
                        mediaAssets.filter((asset) => asset.kind === "image").length > 1 && (
                          <p className="mt-2 text-xs font-medium text-muted-foreground">
                            Carousel ·{" "}
                            {mediaAssets.filter((asset) => asset.kind === "image").length}{" "}
                            images
                          </p>
                        )}
                    </div>
                  )}
                </div>
              )}

              {viewMode === "compare" && (
                <div>
                  <div className="grid gap-3 lg:grid-cols-2">
                    <div>
                      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Original text
                      </h3>
                      <p className="mt-1.5 rounded-xl bg-surface-muted px-3 py-2.5 text-sm leading-[1.55] whitespace-pre-wrap">
                        {originalText || "No original text yet."}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        {activePlatform === "instagram"
                          ? "Instagram Pro"
                          : PLATFORM_LABELS[activePlatform]}{" "}
                        version
                      </h3>
                      <div className="mt-1.5 rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 text-sm leading-[1.55] whitespace-pre-wrap">
                        {activeText.split("\n").map((line, index) => {
                          const changed =
                            line.trim() !== "" &&
                            !originalText
                              .split("\n")
                              .includes(line);
                          return (
                            <span
                              key={index}
                              className={
                                changed
                                  ? "rounded bg-amber-100 px-0.5 text-foreground"
                                  : undefined
                              }
                            >
                              {line}
                              {"\n"}
                            </span>
                          );
                        })}
                        {!activeText && "No version text yet."}
                      </div>
                    </div>
                  </div>
                  <p className="mt-3">
                    {activeText === originalText ? (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-emerald-700">
                        Matches original
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-amber-800">
                        Modified from original
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          </section>
          </>
        )}
      </form>

      {/* Sticky lower action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.08] bg-white pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-none">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-black/[0.12] bg-white px-5 text-sm font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            <Save aria-hidden="true" className="size-4 shrink-0" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={openSchedule}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
          >
            Schedule
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </button>
        </div>
        {(barHint || saveNotice) && (
          <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-2 px-3 pb-2.5 sm:px-4">
            {barHint && (
              <p className="text-xs font-medium text-[#B42332]" role="alert">
                {barHint}
              </p>
            )}
            {saveNotice && (
              <p className="inline-flex items-center gap-2 text-xs text-muted-foreground" role="status">
                {saveNotice}
                <Link
                  href="/app/library?tab=drafts"
                  className="font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
                >
                  View drafts
                </Link>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Schedule bottom sheet */}
      {showSchedule && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Close scheduling"
            onClick={() => {
              setShowSchedule(false);
              setScheduledDone(null);
            }}
            className="absolute inset-0 cursor-pointer bg-black/25"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Schedule post"
            className="notification-pop relative max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-black/[0.08] bg-white p-5 shadow-none sm:max-w-md sm:rounded-3xl"
          >
            {scheduledDone ? (
              <div className="text-center">
                <span
                  aria-hidden="true"
                  className="mx-auto grid size-11 place-items-center rounded-full bg-surface-accent text-primary"
                >
                  <Check className="size-5" />
                </span>
                <h2 className="mt-3 text-base font-semibold tracking-tight">
                  Scheduled in PostKore
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {scheduledDone.label}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Link
                    href={`/app/calendar?date=${scheduledDone.dateKey}`}
                    className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
                  >
                    View in Calendar
                  </Link>
                  <Link
                    href="/app/library?tab=scheduled"
                    className="inline-flex h-10 items-center rounded-full border border-black/[0.12] bg-white px-4 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
                  >
                    Library scheduled
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowSchedule(false);
                    setScheduledDone(null);
                  }}
                  className="mt-3 cursor-pointer text-sm font-medium text-muted-foreground underline-offset-4 hover:underline"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold tracking-tight">
                      Schedule in PostKore
                    </h2>
                    <p className="mt-1 text-xs leading-snug text-muted-foreground">
                      Saved to your PostKore schedule. Auto-publishing
                      requires connecting social accounts first.
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => setShowSchedule(false)}
                    className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Approved versions">
                  {channels.map((id) => (
                    <span
                      key={id}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                        approvedNow(id)
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-surface-muted text-muted-foreground"
                      }`}
                    >
                      {approvedNow(id) && (
                        <Check aria-hidden="true" className="size-3 shrink-0" />
                      )}
                      {id === "instagram" ? "Instagram Pro" : PLATFORM_LABELS[id]}
                      {approvedNow(id) ? " approved" : " needs approval"}
                    </span>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="schedule-date" className="text-sm font-medium">
                      Date
                    </label>
                    <input
                      id="schedule-date"
                      type="date"
                      value={scheduleDate}
                      onChange={(event) => {
                        setScheduleDate(event.target.value);
                        setScheduleError(undefined);
                      }}
                      aria-invalid={scheduleError ? true : undefined}
                      className={`${inputClassName} mt-1.5`}
                    />
                  </div>
                  <div>
                    <label htmlFor="schedule-time" className="text-sm font-medium">
                      Time
                    </label>
                    <input
                      id="schedule-time"
                      type="time"
                      value={scheduleTime}
                      onChange={(event) => {
                        setScheduleTime(event.target.value);
                        setScheduleError(undefined);
                      }}
                      aria-invalid={scheduleError ? true : undefined}
                      aria-describedby={scheduleError ? "schedule-sheet-error" : undefined}
                      className={`${inputClassName} mt-1.5`}
                    />
                  </div>
                </div>
                {scheduleError && (
                  <p id="schedule-sheet-error" className="mt-2 text-sm text-[#B42332]">
                    {scheduleError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={confirmSchedule}
                  className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
                >
                  <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
                  Confirm schedule
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
