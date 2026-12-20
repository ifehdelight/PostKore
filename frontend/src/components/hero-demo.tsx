"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/platform-icons";

const PHASE_DURATION = 2200;
const PHASE_COUNT = 4;

const phaseLabels = ["Idea", "Draft", "Preview", "Approved"];
const phaseBadgeClasses = [
  "bg-[#FEF3C7] text-[#92400E] dark:bg-[#3A2E14] dark:text-[#FCD34D]",
  "bg-[#FEF3C7] text-[#92400E] dark:bg-[#3A2E14] dark:text-[#FCD34D]",
  "bg-[#DBEAFE] text-[#1E40AF] dark:bg-[#172A4A] dark:text-[#93C5FD]",
  "bg-[#DCFCE7] text-[#166534] dark:bg-[#123524] dark:text-[#86EFAC]",
];

function SidebarIcon({ children, isActive = false }: { children: React.ReactNode; isActive?: boolean }) {
  return (
    <span
      className={`grid size-9 place-items-center rounded-xl ${
        isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"
      }`}
    >
      {children}
    </span>
  );
}

function HomeGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-5">
      <path d="M4 11.5L12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1v-8.5z" />
    </svg>
  );
}

function CalendarGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-5">
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

function PlusGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="size-5">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function LibraryGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-5">
      <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 1 4 19.5v-15z" />
      <path d="M4 19.5A1.5 1.5 0 0 1 5.5 18H19v3H5.5A1.5 1.5 0 0 1 4 19.5z" />
    </svg>
  );
}

function ProfileGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-5">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5" />
    </svg>
  );
}

function CursorBlink() {
  return (
    <motion.span
      aria-hidden="true"
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
      className="ml-0.5 inline-block h-4 w-[2px] bg-primary align-text-bottom"
    />
  );
}

function IdeaPanel() {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Your idea
      </p>
      <div className="mt-2.5 rounded-xl border border-border bg-surface p-3.5 text-sm leading-relaxed">
        Launching something new this week — help me explain why it matters
        <CursorBlink />
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-semibold">
          <XIcon className="size-3.5 text-foreground" /> X
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground">
          <LinkedInIcon className="size-3.5" /> LinkedIn
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground">
          <InstagramIcon className="size-4" /> Instagram
        </span>
      </div>
    </div>
  );
}

function DraftPanel() {
  const lines = [
    "We built PostKore so every post starts as one idea —",
    "drafted in your voice, shaped for each platform,",
    "and published only when you approve it.",
  ];
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        AI draft · in your voice
      </p>
      <div className="mt-2.5 rounded-xl border border-border bg-surface-muted/60 p-3.5">
        {lines.map((line, index) => (
          <motion.p
            key={line}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + index * 0.18, duration: 0.35 }}
            className="text-sm leading-relaxed"
          >
            {line}
          </motion.p>
        ))}
        <p className="mt-3 text-xs text-muted-foreground">
          Adapted for X + LinkedIn · your meaning preserved
        </p>
      </div>
    </div>
  );
}

function PreviewCard({ showApproveRow = false }: { showApproveRow?: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-3.5 shadow-sm">
      <div className="flex items-center gap-2.5">
        <span className="block size-8 shrink-0 overflow-hidden rounded-[24%]">
          <Image
            src="/brand/app-icons/icon-192.png"
            alt=""
            width={32}
            height={32}
            className="size-full object-cover"
          />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">PostKore</span>
          <span className="block truncate text-xs text-muted-foreground">@postkore · just now</span>
        </span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-surface-muted px-2 py-1 text-[11px] font-semibold">
          <XIcon className="size-3 text-foreground" /> X
        </span>
      </div>
      <p className="mt-3 text-sm leading-relaxed">
        We built PostKore so every post starts as one idea — drafted in your
        voice, shaped for each platform, and published only when you approve
        it.
      </p>
      {showApproveRow && (
        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-border pt-3.5">
          <motion.span
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="inline-flex h-8 items-center rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground"
          >
            Approve post
          </motion.span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="size-4 text-[#16A34A] dark:text-[#4ADE80]">
              <circle cx="12" cy="12" r="9" />
              <path d="M8.5 12.5l2.5 2.5 4.5-5" />
            </svg>
            Approved · Scheduled tomorrow, 9:00 AM
          </span>
        </div>
      )}
    </div>
  );
}

function PreviewPanel() {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Preview · X
      </p>
      <div className="mt-2.5">
        <PreviewCard />
      </div>
    </div>
  );
}

function ApprovedPanel() {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Review · approve · schedule
      </p>
      <div className="mt-2.5">
        <PreviewCard showApproveRow />
      </div>
    </div>
  );
}

const panels = [<IdeaPanel key="idea" />, <DraftPanel key="draft" />, <PreviewPanel key="preview" />, <ApprovedPanel key="approved" />];

export function HeroDemo() {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || shouldReduceMotion) return;
    const timer = setInterval(() => {
      setPhase((current) => (current + 1) % PHASE_COUNT);
    }, PHASE_DURATION);
    return () => clearInterval(timer);
  }, [isPaused, shouldReduceMotion]);

  const displayedPhase = shouldReduceMotion ? 3 : phase;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      <div
        role="img"
        aria-label="PostKore Create workspace demonstrating drafting, previewing, approving and scheduling a post"
      >
        <div
          aria-hidden="true"
          className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_24px_60px_rgba(25,20,35,0.12)]"
        >
          {/* Browser chrome */}
          <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-[#FF5F57]" />
              <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="size-2.5 rounded-full bg-[#28C840]" />
            </span>
            <span className="mx-auto rounded-md bg-surface-muted px-3 py-1 font-mono text-[11px] font-medium text-muted-foreground">
              postkore.app/create
            </span>
            <span className="size-2.5" />
          </div>

          <div className="flex">
            {/* Icon rail */}
            <div className="hidden w-14 shrink-0 flex-col items-center gap-1.5 border-r border-border py-3.5 sm:flex">
              <SidebarIcon>
                <HomeGlyph />
              </SidebarIcon>
              <SidebarIcon>
                <CalendarGlyph />
              </SidebarIcon>
              <SidebarIcon isActive>
                <PlusGlyph />
              </SidebarIcon>
              <SidebarIcon>
                <LibraryGlyph />
              </SidebarIcon>
              <SidebarIcon>
                <ProfileGlyph />
              </SidebarIcon>
            </div>

            {/* Main pane */}
            <div className="min-w-0 flex-1 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">Create post</p>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-300 ${phaseBadgeClasses[displayedPhase]}`}
                >
                  {displayedPhase === 3 ? "Scheduled" : phaseLabels[displayedPhase]}
                </span>
              </div>

              {/* Post Route progress */}
              <div className="mt-3.5 flex gap-1.5">
                {phaseLabels.map((label, index) => (
                  <span
                    key={label}
                    className="h-1 flex-1 overflow-hidden rounded-full bg-border"
                  >
                    {index < displayedPhase && <span className="block h-full w-full bg-primary" />}
                    {index === displayedPhase && (
                      <motion.span
                        key={`${displayedPhase}-${isPaused}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: shouldReduceMotion || isPaused ? 0 : PHASE_DURATION / 1000,
                          ease: "linear",
                        }}
                        className="block h-full w-full origin-left bg-primary"
                      />
                    )}
                  </span>
                ))}
              </div>

              <div className="relative mt-4 min-h-[248px] sm:min-h-[264px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={displayedPhase}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    {panels[displayedPhase]}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!shouldReduceMotion && (
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setIsPaused((paused) => !paused)}
            aria-label={isPaused ? "Play demo" : "Pause demo"}
            title={isPaused ? "Play demo" : "Pause demo"}
            className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-surface text-muted-foreground shadow-sm transition-colors hover:text-foreground"
          >
            {isPaused ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 size-3.5">
                <path d="M8 5v14l11-7z" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-3.5">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            )}
          </button>
        </div>
      )}
    </motion.div>
  );
}
