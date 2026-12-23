"use client";

import {
  CalendarDays,
  Home,
  Library,
  Plus,
  Settings,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type AppNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

// Confirmed primary navigation (docs/01 blueprint §3.1, docs/03 §3):
// Home | Calendar | Create | Library | Profile, with Create as the
// prominent central action. Settings stays separate from Profile.
const primaryItems: AppNavItem[] = [
  { label: "Home", href: "/app/home", icon: Home },
  { label: "Calendar", href: "/app/calendar", icon: CalendarDays },
  { label: "Create", href: "/app/create", icon: Plus },
  { label: "Library", href: "/app/library", icon: Library },
  { label: "Profile", href: "/app/profile", icon: UserRound },
];

export const settingsItem: AppNavItem = {
  label: "Settings",
  href: "/app/settings",
  icon: Settings,
};

function isActive(pathname: string, href: string) {
  if (href === "/app/home") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebarNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="App sections" className="flex flex-col gap-1">
      {primaryItems.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm transition-colors ${
              active
                ? "bg-surface-accent font-semibold text-primary dark:text-primary"
                : "font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground"
            }`}
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppSettingsNav() {
  const pathname = usePathname();
  const active = isActive(pathname, settingsItem.href);
  const Icon = settingsItem.icon;
  return (
    <nav aria-label="Settings" className="flex flex-col gap-1">
      <Link
        href={settingsItem.href}
        aria-current={active ? "page" : undefined}
        className={`inline-flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm transition-colors ${
          active
            ? "bg-surface-accent font-semibold text-primary dark:text-primary"
            : "font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground"
        }`}
      >
        <Icon aria-hidden="true" className="size-5 shrink-0" />
        {settingsItem.label}
      </Link>
    </nav>
  );
}

export function AppBottomTabs() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Primary"
      data-app-tabs
      className="grid grid-cols-5 items-end px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)]"
    >
      {primaryItems.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        if (item.href === "/app/create") {
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="flex flex-col items-center gap-1 pb-0.5 text-primary"
            >
              <span className="grid size-12 -translate-y-2 place-items-center rounded-full bg-primary text-primary-foreground shadow-none">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <span className="-mt-2 text-[11px] leading-none font-semibold">
                {item.label}
              </span>
            </Link>
          );
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center gap-1 py-1 transition-colors ${
              active
                ? "font-semibold text-primary"
                : "font-medium text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon aria-hidden="true" className="size-5" />
            <span className="text-[11px] leading-none">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
