"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

export function SheetShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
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
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/25 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="notification-pop relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-black/[0.08] bg-white p-5 shadow-none sm:max-w-md sm:rounded-3xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConnectionDetailsSheet({
  platformName,
  connected,
  accountLabel,
  scopes,
  requiresReconnection,
  setupNotice,
  onClose,
  onDisconnect,
}: {
  platformName: string;
  connected: boolean;
  accountLabel?: string;
  scopes?: string;
  requiresReconnection?: boolean;
  setupNotice: string;
  onClose: () => void;
  onDisconnect?: () => void;
}) {
  const rows: Array<[string, string]> = [
    [
      "Platform / account represented",
      connected ? (accountLabel ?? "Connected account") : "None connected yet",
    ],
    ["Connection status", connected ? "Connected" : "Not connected"],
    [
      "Granted permissions / scopes",
      connected ? (scopes ?? "Not recorded yet") : "None granted yet",
    ],
    [
      "Reconnection status",
      connected
        ? requiresReconnection
          ? "Reconnection required"
          : "No action required"
        : "No action required",
    ],
  ];

  return (
    <SheetShell title="Connection details" onClose={onClose}>
      <p className="mt-1 text-sm font-semibold">{platformName}</p>
      <dl className="mt-3 space-y-2.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-3">
            <dt className="text-xs font-medium text-muted-foreground">
              {label}
            </dt>
            <dd className="text-right text-xs font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 rounded-xl bg-surface-muted px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
        {setupNotice}
      </p>
      {connected && onDisconnect ? (
        <button
          type="button"
          onClick={onDisconnect}
          className="mt-4 inline-flex h-10 cursor-pointer items-center rounded-full bg-[#B42332] px-4 text-sm font-semibold whitespace-nowrap text-white shadow-none"
        >
          Disconnect {platformName}
        </button>
      ) : (
        <button
          type="button"
          disabled
          className="mt-4 inline-flex h-10 cursor-not-allowed items-center rounded-full border border-black/[0.10] bg-white px-4 text-sm font-medium whitespace-nowrap text-muted-foreground opacity-60 shadow-none"
        >
          Disconnect unavailable until connected
        </button>
      )}
    </SheetShell>
  );
}

export function PersonalInfoSheet({
  initial,
  onClose,
  onSave,
}: {
  initial: { displayName: string; handle: string; bio: string };
  onClose: () => void;
  onSave: (info: {
    displayName: string;
    handle: string;
    bio: string;
  }) => void;
}) {
  return (
    <SheetShell title="Edit personal information" onClose={onClose}>
      <form
        className="mt-3 space-y-3"
        onSubmit={(event) => event.preventDefault()}
      >
        <div>
          <label htmlFor="sheet-display-name" className="text-sm font-medium">
            Display name
          </label>
          <input
            id="sheet-display-name"
            type="text"
            defaultValue={initial.displayName}
            placeholder="How PostKore should address you"
            className="mt-1.5 w-full rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="sheet-handle" className="text-sm font-medium">
            Handle
          </label>
          <input
            id="sheet-handle"
            type="text"
            defaultValue={initial.handle}
            placeholder="@yourname"
            className="[margin-top:6px] w-full rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="sheet-bio" className="text-sm font-medium">
            Bio
          </label>
          <textarea
            id="sheet-bio"
            rows={3}
            defaultValue={initial.bio}
            placeholder="A line or two about you and your work"
            className="mt-1.5 w-full resize-none rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            const displayName = (
              document.getElementById("sheet-display-name") as HTMLInputElement
            )?.value ?? "";
            const handle =
              (document.getElementById("sheet-handle") as HTMLInputElement)
                ?.value ?? "";
            const bio =
              (document.getElementById("sheet-bio") as HTMLTextAreaElement)
                ?.value ?? "";
            onSave({ displayName, handle, bio });
            onClose();
          }}
          className="inline-flex h-10 cursor-pointer items-center rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
        >
          Save personal information
        </button>
      </form>
    </SheetShell>
  );
}

export function AddMemorySheet({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (input: {
    category: string;
    text: string;
    evidence?: string;
  }) => void;
}) {
  return (
    <SheetShell title="Add memory" onClose={onClose}>
      <form
        className="mt-3 space-y-3"
        onSubmit={(event) => event.preventDefault()}
      >
        <div>
          <label htmlFor="add-memory-category" className="text-sm font-medium">
            Category
          </label>
          <select
            id="add-memory-category"
            className="mt-1.5 w-full rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
            defaultValue="Writing Style"
          >
            {[
              "Identity and Background",
              "Writing Style",
              "Content Interests",
              "Preferences and Restrictions",
              "Audience and Goals",
              "Learned Behaviour",
            ].map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="add-memory-text" className="text-sm font-medium">
            Memory
          </label>
          <textarea
            id="add-memory-text"
            rows={3}
            placeholder="Write a memory PostKore should keep..."
            className="mt-1.5 w-full resize-none rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="add-memory-source" className="text-sm font-medium">
            Source note <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            id="add-memory-source"
            type="text"
            placeholder="Where this came from, in your words"
            className="mt-1.5 w-full rounded-xl border border-black/[0.10] bg-white px-3.5 py-2.5 text-base shadow-none outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            const category =
              (document.getElementById("add-memory-category") as HTMLSelectElement)
                ?.value ?? "Writing Style";
            const text =
              (document.getElementById("add-memory-text") as HTMLTextAreaElement)
                ?.value.trim() ?? "";
            if (!text) return;
            const evidence =
              (document.getElementById("add-memory-source") as HTMLInputElement)
                ?.value.trim() || undefined;
            onSave({ category, text, evidence });
            onClose();
          }}
          className="inline-flex h-10 cursor-pointer items-center rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
        >
          Save memory
        </button>
      </form>
    </SheetShell>
  );
}

export function ResetPersonaSheet({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <SheetShell title="Reset Persona" onClose={onClose}>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        This clears AI Persona memories, voice notes, and suggestions.
        Your posts, drafts, brand profile, and media stay safe.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex h-10 cursor-pointer items-center rounded-full bg-[#B42332] px-4 text-sm font-semibold whitespace-nowrap text-white shadow-none"
        >
          Reset Persona
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-10 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-4 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
        >
          Keep everything
        </button>
      </div>
    </SheetShell>
  );
}
