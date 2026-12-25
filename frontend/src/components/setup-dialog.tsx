"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

export function SetupDialog({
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
