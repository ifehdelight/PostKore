"use client";

import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Download,
  Languages,
  Lock,
  MonitorSmartphone,
  Scale,
  ShieldCheck,
  Trash2,
  User,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  exportWorkspaceJson,
  hydrateWorkspace,
  setLearningConsent,
  updateNotificationPrefs,
} from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";
import { WORKSPACE_BACKEND } from "@/lib/integration-flags";
import { apiGet } from "@/lib/api-client";
import { signOutUser } from "@/lib/auth-client";
import { getActiveWorkspaceId } from "@/lib/workspace-sync";
import { useSupabaseSessionUser } from "@/lib/supabase/session";
import { SheetShell } from "@/components/profile-sheets";

const ClearDataSheet = dynamic(
  () =>
    import("@/components/profile-sheets").then((mod) => mod.SheetShell),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/25 sm:items-center sm:p-4">
        <div className="h-40 w-full rounded-t-3xl border border-black/[0.08] bg-white p-5 shadow-none sm:max-w-md sm:rounded-3xl">
          <div className="h-2.5 w-2/5 rounded-full bg-black/[0.06]" />
          <div className="mt-3 h-2.5 w-3/4 rounded-full bg-black/[0.06]" />
        </div>
      </div>
    ),
  },
);

function ToggleRow({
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
    <div className="flex items-center justify-between gap-3 py-2.5">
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

function SectionCard({
  id,
  title,
  icon: Icon,
  children,
}: {
  id?: string;
  title: string;
  icon: typeof Lock;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className="mt-4 scroll-mt-20 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none"
      data-app-card
    >
      <h2 className="flex items-center gap-1.5 text-base font-semibold tracking-tight">
        <Icon aria-hidden="true" className="size-[17px] shrink-0 text-primary" />
        {title}
      </h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}

export function SettingsWorkspace({
  username,
  email,
}: {
  username: string | null;
  email: string | null;
}) {
  const state = useWorkspaceState();
  const { user: sessionUser } = useSupabaseSessionUser();
  const effectiveEmail =
    email ??
    (WORKSPACE_BACKEND === "api" ? (sessionUser?.email ?? null) : null);
  const effectiveUsername =
    username ??
    (WORKSPACE_BACKEND === "api"
      ? sessionUser?.username ?? (state.personalInfo.handle || null)
      : null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [browserLabel, setBrowserLabel] = useState("Current browser session");

  useEffect(() => {
    const ua = window.navigator.userAgent;
    const browser = ua.includes("Edg/")
      ? "Edge"
      : ua.includes("Chrome/")
        ? "Chrome"
        : ua.includes("Firefox/")
          ? "Firefox"
          : ua.includes("Safari/")
            ? "Safari"
            : "browser";
    const os = ua.includes("Android")
      ? "Android"
      : ua.includes("iPhone") || ua.includes("iPad")
        ? "iOS"
        : ua.includes("Windows")
          ? "Windows"
          : ua.includes("Mac OS")
            ? "macOS"
            : ua.includes("Linux")
              ? "Linux"
              : "device";
    setBrowserLabel(`Current browser session · ${browser} on ${os}`);
  }, []);

  async function handleExport() {
    const downloadJson = (json: string) => {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "postkore-workspace.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    };
    if (WORKSPACE_BACKEND === "api") {
      const workspaceId = getActiveWorkspaceId();
      if (!workspaceId) {
        setExportNotice("Export is not ready yet. Please try again.");
        return;
      }
      try {
        const data = await apiGet<unknown>(
          `/api/v1/workspaces/${workspaceId}/export`,
        );
        downloadJson(JSON.stringify(data, null, 2));
        setExportNotice("Workspace exported.");
      } catch {
        setExportNotice("Export failed. Please try again.");
      }
      return;
    }
    downloadJson(exportWorkspaceJson());
    setExportNotice("Workspace exported.");
  }

  function handleClearLocal() {
    if (WORKSPACE_BACKEND === "api") {
      try {
        window.localStorage.removeItem("postkore-workspace-v1");
      } catch {
        // Storage may be unavailable; signing out still clears the session.
      }
      void signOutUser().then(() => window.location.assign("/login"));
      return;
    }
    hydrateWorkspace({
      posts: [],
      notifications: [],
      voice: { tone: "", notes: "", avoid: "" },
      personalInfo: { displayName: "", handle: "", bio: "", updatedAt: null },
      brandProfile: state.brandProfile,
      memories: [],
      persona: {
        toneStyle: "",
        writingNotes: "",
        avoidPhrases: "",
        suggestions: [],
        updatedAt: null,
      },
      learningConsent: state.learningConsent,
      notificationPrefs: state.notificationPrefs,
      connectionMeta: {},
      connections: state.connections,
    });
    setShowClearConfirm(false);
    setExportNotice("Local preview data cleared.");
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="sticky top-[52px] z-30 -mx-3 flex h-[52px] items-center gap-2 border-b border-black/[0.08] bg-background/85 px-3 backdrop-blur-xl sm:-mx-4 sm:px-4 lg:top-0">
        <Link
          href="/app/profile"
          aria-label="Back to Profile"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-black/[0.12] bg-white shadow-none transition-colors hover:border-primary/50"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
        </Link>
        <h1 className="text-lg font-bold tracking-tight">Settings</h1>
      </div>

      <SectionCard title="Account and security" icon={Lock}>
        {effectiveEmail ? (
          <p className="text-sm text-muted-foreground">
            Signed in as {effectiveUsername ? `@${effectiveUsername}` : effectiveEmail}. Password and
            two factor controls activate once live account security is
            enabled.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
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
      </SectionCard>

      <SectionCard title="Sessions and devices" icon={MonitorSmartphone}>
        <div className="flex items-center gap-2.5 rounded-xl border border-black/[0.08] bg-surface-muted/60 px-3 py-2.5">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-primary shadow-none"
          >
            <MonitorSmartphone className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium">{browserLabel}</p>
            <p className="text-xs text-muted-foreground">
              Remote device review and revocation require a signed in
              account.
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Notifications" icon={Bell}>
        <div className="divide-y divide-black/[0.08]">
          <ToggleRow
            label="Approval reminders"
            description="Remind you when drafts are waiting for review."
            checked={state.notificationPrefs.approvalReminders}
            onChange={(value) =>
              updateNotificationPrefs({ approvalReminders: value })
            }
          />
          <ToggleRow
            label="Schedule updates"
            description="Confirmations when posts are scheduled in PostKore."
            checked={state.notificationPrefs.scheduleUpdates}
            onChange={(value) =>
              updateNotificationPrefs({ scheduleUpdates: value })
            }
          />
          <ToggleRow
            label="Account alerts"
            description="Security and account notices for your workspace."
            checked={state.notificationPrefs.accountAlerts}
            onChange={(value) =>
              updateNotificationPrefs({ accountAlerts: value })
            }
          />
        </div>
      </SectionCard>

      <SectionCard title="Appearance" icon={Languages}>
        <div className="flex items-center justify-between gap-3 py-1">
          <div className="min-w-0">
            <p className="text-sm font-medium">Theme</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              PostKore runs in light mode only right now.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-surface-accent px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-primary">
            Light mode only
          </span>
        </div>
      </SectionCard>

      <SectionCard id="privacy" title="Privacy and learning consent" icon={ShieldCheck}>
        <div className="divide-y divide-black/[0.08]">
          <ToggleRow
            label="Personal Learning"
            description="Helps PostKore learn your writing style inside your private AI Persona."
            checked={state.learningConsent.personalLearning}
            onChange={(value) => setLearningConsent("personalLearning", value)}
          />
          <ToggleRow
            label="Collective Learning"
            description="Separate opt-in for anonymized product improvements. Off by default."
            checked={state.learningConsent.collectiveLearning}
            onChange={(value) =>
              setLearningConsent("collectiveLearning", value)
            }
          />
        </div>
        <p className="mt-2 text-xs leading-snug text-muted-foreground">
          Personal and Collective Learning are separate controls. Turning
          Personal Learning off keeps your saved memories.
        </p>
      </SectionCard>

      <SectionCard title="Legal & policies" icon={Scale}>
        <ul className="divide-y divide-black/[0.08]">
          {(
            [
              { label: "Terms of Service", href: "/terms" },
              { label: "Privacy Policy", href: "/privacy" },
              { label: "Cookie Policy", href: "/cookies" },
              { label: "AI & Data Policy", href: "/ai-policy" },
              { label: "Acceptable Use", href: "/acceptable-use" },
              { label: "Data Deletion", href: "/data-deletion" },
              { label: "Security", href: "/security" },
            ] as const
          ).map((entry) => (
            <li key={entry.href}>
              <Link
                href={entry.href}
                className="flex items-center justify-between gap-2 py-2.5"
              >
                <span className="text-sm font-medium">{entry.label}</span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
              </Link>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="Subscription and usage" icon={Wallet}>
        <p className="text-sm text-muted-foreground">
          Workspace preview
        </p>
        <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
          Live plan billing and usage tracking activate after account
          launch.
        </p>
      </SectionCard>

      <SectionCard title="Data export and account deletion" icon={Download}>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
            >
              <Download aria-hidden="true" className="size-4 shrink-0" />
              Export workspace data
            </button>
            {exportNotice && (
              <p className="text-sm text-muted-foreground" role="status">
                {exportNotice}
              </p>
            )}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Downloads your real drafts, Persona memories, brand profile,
            and preferences as JSON. Server account deletion requires an
            active signed in account.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 border-t border-black/[0.08] pt-3">
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.12] bg-white px-4 text-sm font-medium whitespace-nowrap text-[#B42332] shadow-none transition-colors hover:border-[#B42332]/50"
            >
              <Trash2 aria-hidden="true" className="size-4 shrink-0" />
              Clear local preview data
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-muted-foreground">
              <User aria-hidden="true" className="size-3.5 shrink-0" />
              Delete account requires sign in
            </span>
          </div>
        </div>
      </SectionCard>

      {showClearConfirm && (
        <ClearDataSheet title="Clear local preview data" onClose={() => setShowClearConfirm(false)}>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            This removes drafts, memories, voice notes, and notifications
            stored on this device. Your brand profile, connections, and
            preferences stay. Server data is not affected.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleClearLocal}
              className="inline-flex h-10 cursor-pointer items-center rounded-full bg-[#B42332] px-4 text-sm font-semibold whitespace-nowrap text-white shadow-none"
            >
              Clear local data
            </button>
            <button
              type="button"
              onClick={() => setShowClearConfirm(false)}
              className="inline-flex h-10 cursor-pointer items-center rounded-full border border-black/[0.12] bg-white px-4 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
            >
              Keep everything
            </button>
          </div>
        </ClearDataSheet>
      )}
    </div>
  );
}
