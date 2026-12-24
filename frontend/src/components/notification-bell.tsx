"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";

export function NotificationBell() {
  const state = useWorkspaceState();
  const unreadNotifications = state.notifications.filter((entry) => !entry.read);
  const unreadCount = unreadNotifications.length;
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
          className="notification-pop absolute top-[calc(100%+8px)] right-0 z-50 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-[rgba(15,10,40,0.10)] bg-white p-4 shadow-none"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="cursor-pointer text-xs font-semibold whitespace-nowrap text-primary underline-offset-4 hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>

          {state.notifications.length === 0 ? (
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
          ) : (
            <ul className="mt-3 space-y-1.5">
              {state.notifications.slice(0, 8).map((notification) => (
                <li key={notification.id}>
                  <Link
                    href={notification.href}
                    onClick={() => {
                      markNotificationRead(notification.id);
                      setIsOpen(false);
                    }}
                    className="block rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 shadow-none transition-colors hover:border-primary/40"
                  >
                    <span className="flex items-center gap-2">
                      {!notification.read && (
                        <span
                          aria-hidden="true"
                          className="size-2 shrink-0 rounded-full bg-primary"
                        />
                      )}
                      <span className="text-sm font-semibold">
                        {notification.title}
                      </span>
                    </span>
                    {notification.body && (
                      <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                        {notification.body}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
