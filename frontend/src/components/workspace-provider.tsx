"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  getServerWorkspaceSnapshot,
  getWorkspaceSnapshot,
  hydrateWorkspace,
  loadLocalWorkspace,
  setLocalPersistenceEnabled,
  setServerOwnedNotifications,
  setWorkspacePersister,
  subscribeWorkspace,
  type WorkspaceState,
} from "@/lib/workspace";
import { WORKSPACE_BACKEND } from "@/lib/integration-flags";
import { getSupabaseClient } from "@/lib/supabase/client";
import { createWorkspaceSync } from "@/lib/workspace-sync";

export function useWorkspaceState(): WorkspaceState {
  return useSyncExternalStore(
    subscribeWorkspace,
    getWorkspaceSnapshot,
    getServerWorkspaceSnapshot,
  );
}

// Bridges the shared client store to persistence:
// - Signed-in sessions hydrate from the server workspace passed by the app
//   layout and persist every change back through /api/app/workspace.
// - Without a session, state hydrates from localStorage after mount (the
//   server snapshot stays empty, so hydration never mismatches).
// - In API mode (WORKSPACE_BACKEND=api) the store hydrates from and syncs
//   to the FastAPI backend instead, with a client-side session gate.
function LegacyWorkspaceProvider({
  hasSession,
  initialState,
  children,
}: {
  hasSession: boolean;
  initialState: WorkspaceState | null;
  children: React.ReactNode;
}) {
  const didHydrate = useRef(false);

  useEffect(() => {
    if (didHydrate.current) return;
    didHydrate.current = true;

    if (!hasSession) {
      hydrateWorkspace(loadLocalWorkspace());
      return;
    }

    setWorkspacePersister((state) => {
      void fetch("/api/app/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state }),
      }).catch(() => {
        // Local copy still holds the change; the next edit retries the sync.
      });
    });

    if (initialState) {
      hydrateWorkspace(initialState);
    } else {
      void fetch("/api/app/workspace")
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (data && data.state) hydrateWorkspace(data.state);
        })
        .catch(() => {
          hydrateWorkspace(loadLocalWorkspace());
        });
    }

    return () => {
      setWorkspacePersister(null);
    };
    // Hydration runs once per mount; later soft navigations keep the store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{children}</>;
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error("Timed out.")), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function ApiWorkspaceProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/app/home";
  const [ready, setReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const didBoot = useRef(false);

  useEffect(() => {
    if (didBoot.current) return;
    didBoot.current = true;
    let cancelled = false;
    setLocalPersistenceEnabled(false);
    setServerOwnedNotifications(true);
    const sync = createWorkspaceSync({
      onError: (message) => {
        if (!cancelled) setSyncError(message);
      },
    });

    async function boot() {
      const client = getSupabaseClient();
      const loginTarget = `/login?next=${encodeURIComponent(pathname)}`;
      if (!client) {
        window.location.assign(loginTarget);
        return;
      }
      let hasSession = false;
      try {
        const { data } = await withTimeout(client.auth.getSession(), 8000);
        hasSession = Boolean(data.session);
      } catch {
        hasSession = false;
      }
      if (cancelled) return;
      if (!hasSession) {
        window.location.assign(loginTarget);
        return;
      }
      try {
        const state = await withTimeout(sync.hydrate(), 15000);
        if (cancelled) return;
        hydrateWorkspace(state);
        setWorkspacePersister((nextState) => {
          sync.enqueue(nextState);
        });
        if (!state.personalInfo.handle) {
          window.location.assign(
            `/onboarding/username?next=${encodeURIComponent(pathname)}`,
          );
          return;
        }
        setReady(true);
      } catch {
        if (!cancelled) window.location.assign(loginTarget);
      }
    }
    void boot();

    return () => {
      cancelled = true;
      setWorkspacePersister(null);
    };
    // Boot once per mount; soft navigations keep the hydrated store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-4">
        <p role="status" className="text-sm text-muted-foreground">
          Loading your workspace...
        </p>
      </div>
    );
  }

  return (
    <>
      {syncError && (
        <div
          role="alert"
          className="fixed inset-x-3 bottom-24 z-[60] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#B42332]/25 bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42332] shadow-none sm:bottom-6"
        >
          <span>{syncError} Your next change will retry saving.</span>
          <button
            type="button"
            onClick={() => setSyncError(null)}
            aria-label="Dismiss save warning"
            className="shrink-0 rounded-full border border-[#B42332]/30 px-2.5 py-1 text-xs font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}
      {children}
    </>
  );
}

export function WorkspaceProvider({
  hasSession,
  initialState,
  children,
}: {
  hasSession: boolean;
  initialState: WorkspaceState | null;
  children: React.ReactNode;
}) {
  if (WORKSPACE_BACKEND === "api") {
    return <ApiWorkspaceProvider>{children}</ApiWorkspaceProvider>;
  }
  return (
    <LegacyWorkspaceProvider
      hasSession={hasSession}
      initialState={initialState}
    >
      {children}
    </LegacyWorkspaceProvider>
  );
}
