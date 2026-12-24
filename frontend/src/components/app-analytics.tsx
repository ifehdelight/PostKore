"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { connectedSocialCount } from "@/lib/workspace";
import { useWorkspaceState } from "@/components/workspace-provider";

type RangeKey = "7D" | "30D";
type MetricKey = "views" | "likes";

const RANGES: RangeKey[] = ["7D", "30D"];
const METRICS: Array<{ key: MetricKey; label: string }> = [
  { key: "views", label: "Views" },
  { key: "likes", label: "Likes" },
];

function buildPath(values: number[], width: number, height: number) {
  if (values.length === 0) return { line: "", area: "" };
  const max = Math.max(...values, 1);
  const points = values.map((value, index) => {
    const x =
      values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
    const y = height - (value / max) * (height - 16) - 8;
    return { x, y };
  });
  const line = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`)
    .join(" ");
  return {
    line,
    area: `${line} L${width},${height} L0,${height} Z`,
    points,
  };
}

function dateLabels(count: number): string[] {
  const today = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (count - 1 - index));
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(date);
  });
}

export function AppAnalytics({
  viewsSeries,
  likesSeries,
  lastUpdatedLabel,
}: {
  viewsSeries?: number[];
  likesSeries?: number[];
  lastUpdatedLabel?: string;
}) {
  const workspace = useWorkspaceState();
  const connectedCount = connectedSocialCount(workspace);
  const [range, setRange] = useState<RangeKey>("7D");
  const [metric, setMetric] = useState<MetricKey>("views");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const hasAccount = connectedCount > 0;
  const fullSeries = metric === "views" ? viewsSeries : likesSeries;
  const visibleSeries = fullSeries?.slice(range === "7D" ? -7 : -30);
  const hasRealData = hasAccount && !!visibleSeries && visibleSeries.length > 0;
  const labels = visibleSeries ? dateLabels(visibleSeries.length) : [];
  const chart = visibleSeries ? buildPath(visibleSeries, 320, 120) : null;

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!visibleSeries || visibleSeries.length === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    const index = Math.round(ratio * (visibleSeries.length - 1));
    setActiveIndex(
      Math.min(Math.max(index, 0), visibleSeries.length - 1),
    );
  }

  return (
    <section aria-labelledby="analytics-heading" className="mt-5">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2
          id="analytics-heading"
          className="text-base font-semibold tracking-tight"
        >
          Analytics
        </h2>
        <div
          role="group"
          aria-label="Chart range"
          className="flex shrink-0 items-center gap-0.5 rounded-full border border-black/[0.08] bg-white p-0.5 text-xs font-medium shadow-none"
        >
          {RANGES.map((option) => {
            const isActive = range === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setRange(option);
                  setActiveIndex(null);
                }}
                className={`cursor-pointer rounded-full px-2.5 py-1 whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-surface-accent font-semibold text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div
        data-app-card
        className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-none"
      >
        {!hasAccount ? (
          <div className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 320 120"
              preserveAspectRatio="none"
              className="block h-[120px] w-full"
            >
              <line x1="0" y1="30" x2="320" y2="30" stroke="rgba(15,10,40,0.05)" strokeWidth="1" />
              <line x1="0" y1="60" x2="320" y2="60" stroke="rgba(15,10,40,0.05)" strokeWidth="1" />
              <line x1="0" y1="90" x2="320" y2="90" stroke="rgba(15,10,40,0.05)" strokeWidth="1" />
              <path
                d="M0,96 C40,88 64,70 96,74 C128,78 152,58 184,62 C216,66 240,44 272,40 C296,37 312,30 320,28 L320,120 L0,120 Z"
                fill="rgba(108,77,255,0.10)"
              />
              <path
                d="M0,96 C40,88 64,70 96,74 C128,78 152,58 184,62 C216,66 240,44 272,40 C296,37 312,30 320,28"
                fill="none"
                stroke="rgba(108,77,255,0.35)"
                strokeWidth="2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              {range === "30D" &&
                Array.from({ length: 30 }, (_, index) => {
                  const barHeight = 26 + ((index * 37) % 58);
                  return (
                    <rect
                      key={index}
                      x={index * 10.4 + 2}
                      y={120 - barHeight}
                      width="6"
                      height={barHeight}
                      rx="3"
                      fill="rgba(108,77,255,0.18)"
                    />
                  );
                })}
            </svg>
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="pointer-events-auto flex flex-col items-center gap-2 rounded-2xl border border-black/[0.08] bg-white px-4 py-3 text-center shadow-none">
                <p className="text-xs font-medium sm:text-sm">
                  Connect an account to unlock your{" "}
                  {range === "7D" ? "7-day" : "30-day"} chart
                </p>
                <Link
                  href="/app/profile#socials"
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-none transition-colors hover:bg-primary-hover"
                >
                  Link socials
                  <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
                </Link>
              </div>
            </div>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {range === "7D" ? "7-day preview" : "30-day preview"}
            </p>
          </div>
        ) : hasRealData && chart && visibleSeries ? (
          <>
            <div className="mb-3 flex items-center gap-1.5">
              {METRICS.map((option) => {
                const isActive = metric === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setMetric(option.key);
                      setActiveIndex(null);
                    }}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-surface-accent font-semibold text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <div
              className="relative touch-none"
              onPointerMove={onPointerMove}
              onPointerLeave={() => setActiveIndex(null)}
            >
              <svg
                viewBox="0 0 320 120"
                preserveAspectRatio="none"
                className="block h-[120px] w-full"
                role="img"
                aria-label={`${metric === "views" ? "Views" : "Likes"} chart, last ${visibleSeries.length} days`}
              >
                <line x1="0" y1="30" x2="320" y2="30" stroke="rgba(15,10,40,0.05)" strokeWidth="1" />
                <line x1="0" y1="60" x2="320" y2="60" stroke="rgba(15,10,40,0.05)" strokeWidth="1" />
                <line x1="0" y1="90" x2="320" y2="90" stroke="rgba(15,10,40,0.05)" strokeWidth="1" />
                <path d={chart.area} fill="rgba(108,77,255,0.12)" />
                <path
                  d={chart.line}
                  fill="none"
                  stroke="#6c4dff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                {activeIndex !== null && chart.points?.[activeIndex] && (
                  <circle
                    cx={chart.points[activeIndex].x}
                    cy={chart.points[activeIndex].y}
                    r="3.5"
                    fill="#6c4dff"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                )}
              </svg>
              {activeIndex !== null && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 rounded-full border border-black/[0.08] bg-white px-2.5 py-1 text-xs font-semibold whitespace-nowrap shadow-none"
                  style={{
                    left: `${(activeIndex / Math.max(visibleSeries.length - 1, 1)) * 100}%`,
                    transform: "translateX(-50%)",
                  }}
                >
                  {visibleSeries[activeIndex].toLocaleString()} ·{" "}
                  {labels[activeIndex]}
                </div>
              )}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {lastUpdatedLabel
                ? `Last updated: ${lastUpdatedLabel}`
                : "Last updated: not available yet"}
            </p>
          </>
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No synced figures yet. Figures will appear here once platform
            data syncs.
          </p>
        )}
      </div>
    </section>
  );
}
