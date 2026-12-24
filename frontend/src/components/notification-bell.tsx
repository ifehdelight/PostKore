"use client";

import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// No notifications backend exists yet, so the unread count is honestly
// zero: the purple dot and the Mark all read action only render once a
// real count above zero is supplied.
const unreadCount = 0;

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={wrapperRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label="Notifications"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground shadow-none transition-[background-color,transform] duration-150 hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95"
      >
        <Bell aria-hidden="true" className="size-5" strokeWidth={1.8} />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary"
          />
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="notification-pop absolute top-[calc(100%+8px)] right-0 z-50 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-[rgba(15,10,40,0.10)] bg-surface p-4 shadow-none"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="mt-4 flex flex-col items-start gap-2.5 text-left">
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-full bg-surface-muted text-muted-foreground"
            >
              <Bell aria-hidden="true" className="size-[18px]" />
            </span>
            <p className="text-sm font-medium">You are all caught up.</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Approval reminders and account updates will appear here.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
