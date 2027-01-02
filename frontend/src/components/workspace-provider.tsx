"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  getServerWorkspaceSnapshot,
  getWorkspaceSnapshot,
  hydrateWorkspace,
  setWorkspacePersister,
  subscribeWorkspace,
  type WorkspaceState,
} from "@/lib/workspace";
import {
  getSupabaseClient,
  waitForAccessToken,
} from "@/lib/supabase/client";
import { createWorkspaceSync } from "@/lib/workspace-sync";

export function useWorkspaceState(): WorkspaceState {
  return useSyncExternalStore(
    subscribeWorkspace,
    getWorkspaceSnapshot,
    getServerWorkspaceSnapshot,
  );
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

// Hydrates the shared store from the FastAPI backend and gates /app/* on a
// Supabase session (no unauthenticated preview mode). The store compiles
// and renders empty until ready, so server and first client paint agree.
export function WorkspaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/app/home";
  const [ready, setReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const didBoot = useRef(false);

  useEffect(() => {
    if (didBoot.current) return;
    didBoot.current = true;
    let cancelled = false;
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
      const token = await waitForAccessToken(8000).catch(() => null);
      if (cancelled) return;
      if (!token) {
        window.location.assign(loginTarget);
        return;
      }
      try {
        const state = await withTimeout(sync.hydrate(), 60000);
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
