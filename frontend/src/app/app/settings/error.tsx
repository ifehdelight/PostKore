"use client";

import { AppErrorCard } from "@/components/app-error-card";

export default function SettingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <AppErrorCard
      error={error}
      reset={reset}
      heading="Could not load Settings"
    />
  );
}
