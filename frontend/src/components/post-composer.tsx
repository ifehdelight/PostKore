"use client";

import { ArrowRight, Check, RotateCcw, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { shakeElement } from "@/components/auth-form";
import {
  addNotification,
  PLATFORM_IDS,
  PLATFORM_LABELS,
  PLATFORM_LIMITS,
  savePost,
  type PlatformId,
  type PostStatus,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";

const inputClassName =
  "w-full rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm";

export function PostComposer({
  mode,
  idea,
  draftId,
}: {
  mode: "post" | "note";
  idea: string | null;
  draftId: string | null;
}) {
  const router = useRouter();
  const state = useWorkspaceState();
  const formRef = useRef<HTMLFormElement>(null);
  const loadedDraftRef = useRef(false);

  const [title, setTitle] = useState("");
  const [sourceText, setSourceText] = useState(mode === "note" ? (idea ?? "") : "");
  const [originalText, setOriginalText] = useState(mode === "post" ? (idea ?? "") : "");
  const [channels, setChannels] = useState<PlatformId[]>([]);
  const [versions, setVersions] = useState<Partial<Record<PlatformId, string>>>({});
  const [activePlatform, setActivePlatform] = useState<PlatformId | null>(null);
  const [existingStatus, setExistingStatus] = useState<PostStatus | null>(null);
  const [textError, setTextError] = useState<string | undefined>(undefined);
  const [channelError, setChannelError] = useState<string | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  // Editing an existing draft: load it into the composer once available.
  useEffect(() => {
    if (!draftId || loadedDraftRef.current) return;
    const post = state.posts.find((entry) => entry.id === draftId);
    if (!post) return;
    loadedDraftRef.current = true;
    setTitle(post.title);
    setSourceText(post.sourceText ?? "");
    setOriginalText(post.originalText);
    setChannels(post.channels);
    setVersions(post.platformVersions);
    setActivePlatform(post.channels[0] ?? null);
    setExistingStatus(post.status);
  }, [draftId, state.posts]);

  function toggleChannel(id: PlatformId) {
    setChannelError(undefined);
    setChannels((current) => {
      const selected = current.includes(id);
      const next = selected
        ? current.filter((channel) => channel !== id)
        : [...current, id];
      if (!selected) {
        setVersions((currentVersions) => ({
          ...currentVersions,
          [id]: currentVersions[id] ?? originalText,
        }));
        setActivePlatform(id);
      } else if (activePlatform === id) {
        setActivePlatform(next[0] ?? null);
      }
      return next;
    });
  }

  function validate(forApproval: boolean): boolean {
    const nextTextError = originalText.trim()
      ? undefined
      : "Write your original draft first.";
    const nextChannelError =
      forApproval && channels.length === 0
        ? "Choose at least one channel before sending for approval."
        : undefined;
    setTextError(nextTextError);
    setChannelError(nextChannelError);
    if (nextTextError || nextChannelError) {
      shakeElement(formRef.current);
      document
        .getElementById(nextTextError ? "original-text" : "channel-x")
        ?.focus();
      return false;
    }
    return true;
  }

  function collectVersions() {
    const collected: Partial<Record<PlatformId, string>> = {};
    for (const id of channels) {
      collected[id] = versions[id] ?? originalText;
    }
    return collected;
  }

  function handleSaveDraft() {
    if (!validate(false)) return;
    setIsSaving(true);
    savePost({
      id: draftId ?? undefined,
      title: title.trim(),
      originalText,
      sourceText: mode === "note" ? sourceText : undefined,
      channels,
      platformVersions: collectVersions(),
      status: existingStatus ?? "draft",
    });
    router.push("/app/library?tab=drafts");
  }

  function handleSendForApproval() {
    if (!validate(true)) return;
    setIsSaving(true);
    const saved = savePost({
      id: draftId ?? undefined,
      title: title.trim(),
      originalText,
      sourceText: mode === "note" ? sourceText : undefined,
      channels,
      platformVersions: collectVersions(),
      status: "pending_approval",
    });
    addNotification({
      title: "Sent for approval",
      body: saved.title || "Your post is waiting for review.",
      href: `/app/library?tab=pending&draft=${saved.id}`,
    });
    router.push(`/app/library?tab=pending&draft=${saved.id}`);
  }

  const activeVersion = activePlatform ? (versions[activePlatform] ?? "") : "";
  const activeLimit = activePlatform ? PLATFORM_LIMITS[activePlatform] : 0;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {mode === "note" ? "From a note or link" : "Write a post"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {mode === "note"
          ? "Paste a note or link, start from it below, then shape each channel version. Your original text stays saved separately."
          : "Write once, shape it per channel, then send it for your approval. Nothing publishes without you."}
      </p>

      <form
        ref={formRef}
        className="mt-6 space-y-5"
        noValidate
        onSubmit={(event) => event.preventDefault()}
      >
        {mode === "note" && (
          <div>
            <label htmlFor="source-text" className="text-sm font-medium">
              Note or link
            </label>
            <textarea
              id="source-text"
              value={sourceText}
              onChange={(event) => setSourceText(event.target.value)}
              rows={4}
              placeholder="Paste a note, a rough idea, or a link to start from..."
              className={`${inputClassName} mt-1.5 resize-y`}
            />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!sourceText.trim()}
                onClick={() => setOriginalText(sourceText)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Start from this note
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </button>
              <p className="text-xs text-muted-foreground">
                Original text is always saved separately.
              </p>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="post-title" className="text-sm font-medium">
            Title or label <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            id="post-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Give this post a short label..."
            className={`${inputClassName} mt-1.5`}
          />
        </div>

        <div>
          <label htmlFor="original-text" className="text-sm font-medium">
            Original draft
          </label>
          <textarea
            id="original-text"
            value={originalText}
            onChange={(event) => {
              setOriginalText(event.target.value);
              setTextError(undefined);
            }}
            rows={6}
            placeholder="Write the post in your own words..."
            aria-invalid={textError ? true : undefined}
            aria-describedby={textError ? "original-text-error" : "original-text-help"}
            className={`${inputClassName} mt-1.5 resize-y`}
          />
          {textError ? (
            <p id="original-text-error" className="mt-1.5 text-sm text-[#B42332]">
              {textError}
            </p>
          ) : (
            <p id="original-text-help" className="mt-1.5 text-xs text-muted-foreground">
              Original text is always saved separately and never changes when
              you edit a channel version.
            </p>
          )}
        </div>

        <fieldset>
          <legend className="text-sm font-medium">Channels</legend>
          <div className="mt-2 flex flex-wrap gap-2" id="channel-x">
            {PLATFORM_IDS.map((id) => {
              const selected = channels.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleChannel(id)}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap shadow-none transition-colors ${
                    selected
                      ? "border-primary/40 bg-surface-accent text-primary"
                      : "border-black/[0.12] bg-white text-foreground hover:border-primary/40"
                  }`}
                >
                  {selected && (
                    <Check aria-hidden="true" className="size-4 shrink-0" />
                  )}
                  {PLATFORM_LABELS[id]}
                </button>
              );
            })}
          </div>
          {channelError && (
            <p className="mt-1.5 text-sm text-[#B42332]">{channelError}</p>
          )}
        </fieldset>

        {channels.length > 0 && activePlatform && (
          <div>
            <div
              role="tablist"
              aria-label="Platform versions"
              className="flex flex-wrap gap-1.5"
            >
              {channels.map((id) => {
                const isActive = id === activePlatform;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActivePlatform(id)}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "border border-black/[0.12] bg-white text-foreground hover:border-primary/40"
                    }`}
                  >
                    {PLATFORM_LABELS[id]}
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              <label htmlFor="platform-version" className="sr-only">
                {PLATFORM_LABELS[activePlatform]} version
              </label>
              <textarea
                id="platform-version"
                value={activeVersion}
                onChange={(event) =>
                  setVersions((current) => ({
                    ...current,
                    [activePlatform]: event.target.value,
                  }))
                }
                rows={5}
                placeholder={`Shape the ${PLATFORM_LABELS[activePlatform]} version...`}
                className={`${inputClassName} resize-y`}
              />
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`text-xs tabular-nums ${
                    activeVersion.length > activeLimit
                      ? "font-semibold text-[#B42332]"
                      : "text-muted-foreground"
                  }`}
                >
                  {activeVersion.length} / {activeLimit.toLocaleString()}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setVersions((current) => ({
                      ...current,
                      [activePlatform]: originalText,
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5 shrink-0" />
                  Reset to original
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveDraft}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-black/[0.12] bg-white px-5 text-sm font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save aria-hidden="true" className="size-4 shrink-0" />
            Save draft
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSendForApproval}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            Send for approval
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </button>
          <Link
            href="/app/library"
            className="text-sm font-medium whitespace-nowrap text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Back to Library
          </Link>
        </div>
      </form>
    </div>
  );
}
