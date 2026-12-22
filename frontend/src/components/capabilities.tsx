"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { PlatformDemo } from "@/components/platform-demo";
import { Reveal } from "@/components/reveal";

function SparklesIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-6">
      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z" />
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
      <path d="M5 16l.7 1.8L7.5 18.5l-1.8.7L5 21l-.7-1.8L2.5 18.5l1.8-.7L5 16z" />
    </svg>
  );
}

function PersonaIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-6">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-6">
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

function LibraryIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-6">
      <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 1 4 19.5v-15z" />
      <path d="M4 19.5A1.5 1.5 0 0 1 5.5 18H19v3H5.5A1.5 1.5 0 0 1 4 19.5z" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-6">
      <path d="M21 3L10.5 13.5" />
      <path d="M21 3l-6.8 18-3.7-7.5L3 9.8 21 3z" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-6">
      <path d="M4 4v16h16" />
      <path d="M8 16v-5M12 16V8M16 16v-7M20 16V6" />
    </svg>
  );
}

function CheckMini({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

const capabilities = [
  {
    icon: <SparklesIcon />,
    title: "Create in your voice",
    body: "Start from an idea, a rough draft, or scattered thoughts. Choose the platform first, then generate or refine content that is shaped for it, never blindly copied everywhere.",
  },
  {
    icon: <PersonaIcon />,
    title: "An AI Persona you control",
    body: "PostKore progressively learns your writing style, interests, and audience. You can inspect, correct, or delete what it remembers, and reset it at any time.",
  },
  {
    icon: <CalendarIcon />,
    title: "Plan ahead with Calendar",
    body: "See what is coming up in month, week, or agenda views, filter by platform or status, and move scheduled content around without losing track of it.",
  },
  {
    icon: <LibraryIcon />,
    title: "Library and media in one place",
    body: "Drafts, generated content, reusable pieces, and media assets live together, searchable, organised into collections, and ready to reuse across posts.",
  },
  {
    icon: <SendIcon />,
    title: "Platform-ready publishing",
    body: "Generate platform-specific versions from one idea, review each one independently, and approve before anything is scheduled or published.",
  },
  {
    icon: <ChartIcon />,
    title: "Learn from performance",
    body: "Follow how your content performs over time and turn those patterns into your next idea, steadily, without the noise.",
  },
];

const cardTints = [
  "bg-[#F3F1F8] dark:bg-[#252133]",
  "bg-[#EEF1F5] dark:bg-[#20242E]",
  "bg-[#F1EFF6] dark:bg-[#262134]",
  "bg-[#F6F1EC] dark:bg-[#2A2420]",
  "bg-[#EDF0F7] dark:bg-[#222A3A]",
];

const diamondTextureClass =
  "[background-image:repeating-linear-gradient(45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px)] dark:[background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px)]";

function PersonaMockup() {
  return (
    <div className="absolute top-1/2 left-1/2 w-64 max-w-[90%] -translate-x-1/2 -translate-y-1/2 rotate-[-5deg] rounded-xl border border-black/5 bg-surface p-3.5 shadow-[0_18px_36px_rgba(25,20,35,0.14)] dark:border-white/10">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary [&_svg]:size-4">
          <PersonaIcon />
        </span>
        <span>
          <span className="block text-xs font-semibold">AI Persona</span>
          <span className="block text-[11px] text-muted-foreground">Direct, founder voice</span>
        </span>
        <span className="ml-auto grid size-6 shrink-0 place-items-center rounded-full bg-[#16A34A] text-white shadow-sm">
          <CheckMini className="size-3.5" />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">
          Tone: Direct
        </span>
        <span className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground">
          Audience: Founders
        </span>
        <span className="rounded-full border border-border px-2 py-1 text-[10px] font-semibold text-muted-foreground">
          Inspect
        </span>
        <span className="rounded-full border border-border px-2 py-1 text-[10px] font-semibold text-muted-foreground">
          Reset
        </span>
      </div>
    </div>
  );
}

function CalendarMockup() {
  return (
    <div className="absolute top-1/2 left-1/2 w-64 max-w-[90%] -translate-x-1/2 -translate-y-1/2 rotate-[-4deg] rounded-xl border border-black/5 bg-surface p-3.5 shadow-[0_18px_36px_rgba(25,20,35,0.14)] dark:border-white/10">
      <div className="flex items-center gap-1.5">
        <span className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground">
          Month
        </span>
        <span className="rounded-full bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground">
          Week
        </span>
        <span className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground">
          Agenda
        </span>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1">
        {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
          <span
            key={index}
            className={`rounded-md py-1.5 text-center text-[10px] font-semibold ${
              index === 2
                ? "bg-primary text-primary-foreground"
                : "bg-surface-muted/70 text-muted-foreground"
            }`}
          >
            {day}
          </span>
        ))}
      </div>
      <span className="mt-2.5 inline-flex rounded-full bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">
        Wed, 9:00 AM
      </span>
    </div>
  );
}

function LibraryMockup() {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute right-1 bottom-24 w-44 rotate-[6deg] rounded-xl border border-black/5 bg-surface p-3 shadow-[0_14px_30px_rgba(25,20,35,0.10)] dark:border-white/10"
      >
        <div className="flex flex-wrap gap-1.5">
          {["Drafts", "Media", "Reusable"].map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-2.5 space-y-1.5">
          <div className="h-1.5 w-4/5 rounded-full bg-foreground/10" />
          <div className="h-1.5 w-3/5 rounded-full bg-foreground/10" />
        </div>
      </div>
      <div className="absolute bottom-5 left-3 w-60 max-w-[85%] rotate-[-3deg] rounded-xl border border-black/5 bg-surface p-3.5 shadow-[0_18px_36px_rgba(25,20,35,0.14)] dark:border-white/10">
        <div className="flex items-center gap-2 rounded-full border border-border px-3 py-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="size-3.5 shrink-0 text-muted-foreground"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.8-3.8" />
          </svg>
          <span className="truncate text-[11px] text-muted-foreground">Search drafts and media</span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">
            Drafts
          </span>
          <span className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground">
            Media
          </span>
          <span className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground">
            Reusable
          </span>
        </div>
      </div>
    </>
  );
}

function PublishingMockup() {
  const rows = [
    { platform: "LinkedIn", offset: "translate-x-0" },
    { platform: "X", offset: "translate-x-3" },
    { platform: "Instagram", offset: "-translate-x-2" },
  ];
  return (
    <div className="absolute top-1/2 left-1/2 flex w-60 max-w-[88%] -translate-x-1/2 -translate-y-1/2 rotate-[-3deg] flex-col gap-2">
      {rows.map((row) => (
        <div
          key={row.platform}
          className={`flex items-center gap-2 rounded-full border border-black/5 bg-surface px-3 py-2 shadow-[0_12px_28px_rgba(25,20,35,0.12)] dark:border-white/10 ${row.offset}`}
        >
          <span className="size-2 shrink-0 rounded-full bg-primary" />
          <span className="text-xs font-semibold">{row.platform}</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-semibold text-[#166534] dark:bg-[#123524] dark:text-[#86EFAC]">
            <CheckMini className="size-3" />
            Approved
          </span>
        </div>
      ))}
    </div>
  );
}

function LearnMockup() {
  return (
    <>
      <div className="absolute bottom-24 left-0 w-44 rotate-[-6deg] rounded-xl border border-black/5 bg-surface p-3.5 shadow-[0_14px_30px_rgba(25,20,35,0.10)] dark:border-white/10">
        <div className="flex h-10 items-end gap-1.5" aria-hidden="true">
          {[40, 60, 50, 85, 70].map((height, index) => (
            <span
              key={index}
              className="w-3 rounded-sm bg-primary/70"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <span className="mt-2.5 inline-flex rounded-full bg-[#DCFCE7] px-2 py-1 text-[10px] font-semibold text-[#166534] dark:bg-[#123524] dark:text-[#86EFAC]">
          Steady growth
        </span>
      </div>
      <div className="absolute right-0 bottom-3 flex w-40 rotate-[4deg] items-center gap-2 rounded-xl border border-black/5 bg-surface p-3 shadow-[0_18px_36px_rgba(25,20,35,0.14)] dark:border-white/10">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary [&_svg]:size-3.5">
          <SparklesIcon />
        </span>
        <span className="text-xs font-semibold whitespace-nowrap">Next idea ready</span>
      </div>
    </>
  );
}

function renderMockup(index: number) {
  switch (index) {
    case 0:
      return <PersonaMockup />;
    case 1:
      return <CalendarMockup />;
    case 2:
      return <LibraryMockup />;
    case 3:
      return <PublishingMockup />;
    default:
      return <LearnMockup />;
  }
}

export function Capabilities() {
  const deckCards = capabilities.slice(1);
  const shouldReduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pileRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const pile = pileRef.current;
    if (!track || !stage || !pile) return;

    const applyTransforms = (progress: number) => {
      const stageHeight = stage.offsetHeight;
      const scaled = progress * 4;
      const isDarkMode = document.documentElement.classList.contains("dark");
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const enterRaw =
          index === 0
            ? 1
            : Math.min(Math.max(scaled - (index - 1), 0), 1);
        // Ease-in-out so each card accelerates gently and lands softly.
        const enter =
          enterRaw < 0.5
            ? 4 * enterRaw * enterRaw * enterRaw
            : 1 - Math.pow(-2 * enterRaw + 2, 3) / 2;
        const buried = Math.min(Math.max(scaled - index, 0), 2);
        const enterY = (1 - enter) * stageHeight;
        const rimY = -buried * 9;
        const scale = 1 - buried * 0.03;
        card.style.zIndex = String(index + 1);
        card.style.transform = `translate3d(0, ${enterY + rimY}px, 0) scale(${scale})`;
        card.style.filter =
          buried > 0
            ? `brightness(${isDarkMode ? 1 - buried * 0.08 : 1 - buried * 0.035})`
            : "none";
      });
    };

    if (shouldReduceMotion) {
      applyTransforms(1);
      return;
    }

    const computeProgress = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = track.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return 0;
      return Math.min(Math.max(-rect.top / scrollable, 0), 1);
    };

    // Dampened follow: current progress chases the scroll target so card
    // motion glides smoothly instead of locking 1:1 to raw scroll position.
    let targetProgress = computeProgress();
    let currentProgress = targetProgress;
    let rafId = 0;
    let isLooping = false;

    const loop = () => {
      currentProgress += (targetProgress - currentProgress) * 0.14;
      if (Math.abs(targetProgress - currentProgress) < 0.0005) {
        currentProgress = targetProgress;
        applyTransforms(currentProgress);
        isLooping = false;
        return;
      }
      applyTransforms(currentProgress);
      rafId = requestAnimationFrame(loop);
    };

    const onScroll = () => {
      targetProgress = computeProgress();
      if (!isLooping) {
        isLooping = true;
        rafId = requestAnimationFrame(loop);
      }
    };

    applyTransforms(currentProgress);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [shouldReduceMotion]);

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="whot-section scroll-mt-20 border-b border-border"
      style={{ "--nav-h": "62px" } as CSSProperties}
    >
      <div className="mx-auto w-full max-w-7xl px-5 pt-16 sm:px-8 sm:pt-20">
        <div className="mx-auto w-full max-w-2xl">
          <h2
            id="capabilities-heading"
            className="max-w-[20ch] text-3xl font-semibold tracking-[-0.04em] text-balance sm:text-4xl"
          >
            More room to make it yours.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Your ideas, drafts, media, and publishing plans belong in one
            considered workflow, not scattered across tabs.
          </p>
        </div>

        <div ref={trackRef} className="whot-track" data-whot-track>
          <div ref={stageRef} className="whot-stage" data-whot-stage>
            <div
              aria-hidden="true"
              className="whot-pinned-title mb-3 shrink-0 text-[clamp(1.35rem,5vw,1.85rem)] leading-[1.15] font-bold tracking-[-0.03em]"
            >
              More room to make it yours.
            </div>
            <div ref={pileRef} className="whot-pile">
              {deckCards.map((capability, index) => (
                <article
                  key={capability.title}
                  ref={(element) => {
                    cardRefs.current[index] = element;
                  }}
                  data-whot-card
                  className={`whot-card ${cardTints[index]}`}
                  style={{ zIndex: index + 1 }}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 ${diamondTextureClass}`}
                  />
                  <div className="relative z-[1] flex min-h-0 flex-1 flex-col p-6 pt-7 pb-0 sm:p-7 sm:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex rounded-full bg-surface/70 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="grid size-10 place-items-center rounded-xl bg-surface/80 text-primary shadow-sm [&_svg]:size-5">
                        {capability.icon}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                      {capability.title}
                    </h3>
                    <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {capability.body}
                    </p>
                    <div
                      aria-hidden="true"
                      className="whot-card-visual pointer-events-none select-none"
                    >
                      {renderMockup(index)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        <Reveal>
          <article id="writing-workspace" className="relative mx-auto mt-12 w-full max-w-[820px] overflow-hidden rounded-3xl border border-black/5 bg-[#F1EFF7] p-5 shadow-[0_16px_44px_rgba(31,23,56,0.06)] dark:border-white/10 dark:bg-[#252133] sm:mt-16 sm:p-7">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 ${diamondTextureClass}`}
            />
            <div className="relative z-[1]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary [&_svg]:size-4">
                    <SparklesIcon />
                  </span>
                  <h3 className="text-base font-semibold">Example writing workspace</h3>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold whitespace-nowrap text-primary">
                  You approve every change
                </span>
              </div>
              <div className="relative mt-5 grid gap-4 md:grid-cols-2">
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 z-10 hidden size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-border bg-surface text-primary shadow-sm md:grid"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </div>
                <div className="flex flex-col rounded-2xl border border-black/5 bg-surface p-5 shadow-sm dark:border-white/10">
                  <p className="text-xs font-semibold text-muted-foreground">Your original</p>
                  <p className="mt-3 text-[15px] leading-7 text-foreground">
                    We&apos;ve been working on something new. Can&apos;t wait to share
                    it with you next week.
                  </p>
                  <span className="mt-5 inline-flex w-fit rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                    Kept as written
                  </span>
                </div>
                <div className="flex flex-col rounded-2xl border border-primary/30 bg-surface p-5 shadow-sm ring-1 ring-primary/15">
                  <p className="text-xs font-semibold text-primary">AI suggestion</p>
                  <p className="mt-3 text-[15px] leading-7 text-foreground">
                    Something new is on its way. We&apos;ve been putting care into
                    every detail, and can&apos;t wait to show you next week.
                  </p>
                  <span className="mt-5 inline-flex w-fit rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                    Review before keeping
                  </span>
                </div>
              </div>
              <div className="mt-5 flex flex-col gap-2.5 border-t border-black/5 pt-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Your writing stays intact until you choose otherwise.
                </p>
                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-black/5 bg-surface px-3 py-1.5 text-xs font-semibold whitespace-nowrap shadow-sm dark:border-white/10">
                  <span className="text-[#16A34A] dark:text-[#4ADE80]">
                    <CheckMini className="size-3.5" />
                  </span>
                  Original remains available
                </span>
              </div>
            </div>
          </article>
        </Reveal>
      </div>
      <div className="mx-auto mt-12 w-full max-w-7xl px-5 pb-20 sm:mt-16 sm:px-8 sm:pb-28">
        <Reveal>
          <PlatformDemo />
        </Reveal>
      </div>
    </section>
  );
}
