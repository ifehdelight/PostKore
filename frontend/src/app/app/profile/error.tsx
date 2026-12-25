"use client";

import { AppErrorCard } from "@/components/app-error-card";

export default function ProfileError({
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
      heading="Could not load Profile"
    />
  );
}
