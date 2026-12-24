"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  getServerWorkspaceSnapshot,
  getWorkspaceSnapshot,
  hydrateWorkspace,
  loadLocalWorkspace,
  setWorkspacePersister,
  subscribeWorkspace,
  type WorkspaceState,
} from "@/lib/workspace";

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
export function WorkspaceProvider({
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
