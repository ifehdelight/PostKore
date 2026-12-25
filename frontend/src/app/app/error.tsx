"use client";

import { AppErrorCard } from "@/components/app-error-card";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <AppErrorCard error={error} reset={reset} />;
}
