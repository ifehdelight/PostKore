"use client";

import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export function AppErrorCard({
  error,
  reset,
  heading = "Something went wrong loading this view",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  heading?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-md px-3 pt-10 sm:px-4">
      <div
        data-app-card
        className="rounded-2xl border border-black/[0.08] bg-white p-5 text-center shadow-none sm:rounded-3xl"
      >
        <span
          aria-hidden="true"
          className="mx-auto grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-600 shadow-none"
        >
          <AlertCircle className="size-5" />
        </span>
        <h1 className="mt-3 text-base font-semibold tracking-tight">
          {heading}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Your saved drafts stay safe on this device. Try again or return
          to Home.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 cursor-pointer items-center rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
          >
            Try again
          </button>
          <Link
            href="/app/home"
            className="inline-flex h-10 items-center rounded-full border border-black/[0.12] bg-white px-4 text-sm font-medium whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            Go to Home
          </Link>
        </div>
        {error.digest && (
          <p className="mt-3 text-[11px] text-muted-foreground">
            Reference: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
