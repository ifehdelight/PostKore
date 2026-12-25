"use client";

import { PLATFORM_LABELS, type PlatformId } from "@/lib/workspace";

export function VersionCompare({
  originalText,
  activeText,
  platform,
}: {
  originalText: string;
  activeText: string;
  platform: PlatformId;
}) {
  const platformLabel =
    platform === "instagram" ? "Instagram Pro" : PLATFORM_LABELS[platform];
  return (
    <div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Original text
          </h3>
          <p className="mt-1.5 rounded-xl bg-surface-muted px-3 py-2.5 text-sm leading-[1.55] whitespace-pre-wrap">
            {originalText || "No original text yet."}
          </p>
        </div>
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {platformLabel} version
          </h3>
          <div className="mt-1.5 rounded-xl border border-black/[0.08] bg-white px-3 py-2.5 text-sm leading-[1.55] whitespace-pre-wrap">
            {activeText.split("\n").map((line, index) => {
              const changed =
                line.trim() !== "" &&
                !originalText.split("\n").includes(line);
              return (
                <span
                  key={index}
                  className={
                    changed
                      ? "rounded bg-amber-100 px-0.5 text-foreground"
                      : undefined
                  }
                >
                  {line}
                  {"\n"}
                </span>
              );
            })}
            {!activeText && "No version text yet."}
          </div>
        </div>
      </div>
      <p className="mt-3">
        {activeText === originalText ? (
          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-emerald-700">
            Matches original
          </span>
        ) : (
          <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-amber-800">
            Modified from original
          </span>
        )}
      </p>
    </div>
  );
}
