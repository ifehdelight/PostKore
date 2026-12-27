"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  XIcon,
} from "@/components/platform-icons";

type PlatformId = "x" | "instagram" | "linkedin" | "facebook" | "threads";

const platforms: {
  id: PlatformId;
  name: string;
  tint: string;
  icon: React.ReactNode;
  meta: string;
  scheduleLabel: string;
  scheduleDay: string;
}[] = [
  { id: "x", name: "X", tint: "#F0EFEC", icon: <XIcon className="size-5 text-foreground" />, meta: "Post · Thread", scheduleLabel: "Mon 8:30 AM", scheduleDay: "Mon" },
  { id: "instagram", name: "Instagram", tint: "#FFF1E6", icon: <InstagramIcon className="size-6" />, meta: "Carousel · Pro", scheduleLabel: "Tue 12:00 PM", scheduleDay: "Tue" },
  { id: "linkedin", name: "LinkedIn", tint: "#EAF2FD", icon: <LinkedInIcon className="size-6" />, meta: "Article · Feed", scheduleLabel: "Wed 9:00 AM", scheduleDay: "Wed" },
  { id: "facebook", name: "Facebook", tint: "#EAF1FE", icon: <FacebookIcon className="size-6" />, meta: "Page · Link post", scheduleLabel: "Thu 5:30 PM", scheduleDay: "Thu" },
  { id: "threads", name: "Threads", tint: "#F3F0FF", icon: <ThreadsIcon className="size-6" />, meta: "Thread · Replies", scheduleLabel: "Fri 11:00 AM", scheduleDay: "Fri" },
];

const fanPositions = [
  { className: "left-[16%] top-[26%] hidden md:block", rotate: -8, amp: 8, period: 6, delay: 0 },
  { className: "left-[18%] top-[70%] hidden sm:block", rotate: -4, amp: 10, period: 7, delay: 0.6 },
  { className: "left-[84%] top-[24%] hidden md:block", rotate: 7, amp: 9, period: 6.5, delay: 0.3 },
  { className: "left-[82%] top-[72%] hidden sm:block", rotate: 4, amp: 7, period: 7.5, delay: 0.9 },
  { className: "left-[50%] top-[16%] hidden lg:block", rotate: 1, amp: 6, period: 8, delay: 1.2 },
];

const calendarDays = [
  { day: "Mon", date: 14 },
  { day: "Tue", date: 15 },
  { day: "Wed", date: 16, isScheduled: true },
  { day: "Thu", date: 17 },
  { day: "Fri", date: 18 },
  { day: "Sat", date: 19 },
  { day: "Sun", date: 20 },
];

function PreviewBody({ platformId }: { platformId: PlatformId }) {
  switch (platformId) {
    case "instagram":
      return (
        <div>
          <div
            aria-hidden="true"
            className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-lg bg-gradient-to-br from-amber-200 via-rose-300 to-violet-400"
          >
            <span className="rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-foreground">
              1 / 4
            </span>
            <span className="text-[11px] font-medium text-white/90">
              Carousel preview
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed">
            Write once. Adapt with care. Publish only when it sounds like
            you.
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Swipe through how one rough note turns into five
            platform-ready drafts, with your original saved untouched.
          </p>
        </div>
      );
    case "linkedin":
      return (
        <div>
          <p className="text-sm leading-relaxed">
            Most scheduling tools rush you straight to Publish.
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            We built PostKore around a calmer sequence:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Keep your original draft intact</li>
            <li>Adapt copy per channel without starting over</li>
            <li>Approve the exact version before it schedules</li>
          </ul>
          <p className="mt-2.5 text-sm leading-relaxed">
            What slows your content workflow down most?
          </p>
        </div>
      );
    case "facebook":
      return (
        <div>
          <p className="text-sm leading-relaxed">
            Ever notice how a quick idea turns into a whole afternoon of
            rewriting for every page? PostKore keeps your original safe
            while helping you tailor a clear version for your Page before
            you hit approve.
          </p>
          <div className="mt-3 rounded-lg border border-border bg-surface-muted/60 p-2.5">
            <p className="text-xs font-semibold">
              PostKore: Write once, adapt clearly
            </p>
            <p className="text-[11px] text-muted-foreground">postkore.app</p>
          </div>
        </div>
      );
    case "threads":
      return (
        <div>
          <p className="text-sm leading-relaxed">
            Hot take: auto-posting ruins half the fun of writing online.
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Draft it in your voice, tweak it for the room, tap approve.
            That is the whole flow.
          </p>
          <p className="mt-3 rounded-xl bg-surface-muted/70 p-2.5 text-xs text-muted-foreground">
            Reply to join the thread...
          </p>
        </div>
      );
    default:
      return (
        <div>
          <p className="text-sm leading-relaxed">
            One idea should not take five rewrites.
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Draft it once in your own voice. Shape each version for the
            feed it lands on. Nothing goes live until you approve it.
            (1/2)
          </p>
          <p className="mt-3">
            <span className="inline-flex rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
              Thread 1/2
            </span>
          </p>
        </div>
      );
  }
}

function renderTabIcon(platformId: PlatformId, isActive: boolean) {
  switch (platformId) {
    case "instagram":
      return <InstagramIcon className="size-4" monochrome={isActive} />;
    case "linkedin":
      return <LinkedInIcon className="size-4" monochrome={isActive} />;
    case "facebook":
      return <FacebookIcon className="size-4" monochrome={isActive} />;
    case "threads":
      return <ThreadsIcon className="size-4" />;
    default:
      return <XIcon className="size-4" />;
  }
}

export function PlatformDemo() {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<PlatformId>("x");
  const active = platforms.find((platform) => platform.id === activeId) ?? platforms[0];

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-border bg-surface-accent px-4 pt-10 pb-8 sm:px-8 sm:pt-12 sm:pb-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-8rem] left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(108,77,255,0.16),transparent_68%)]"
      />
      <div className="relative">
        <h3 className="text-center text-xl font-semibold tracking-tight sm:text-2xl">
          One idea, every platform
        </h3>
        <p className="mx-auto mt-2.5 max-w-md text-center text-sm leading-relaxed text-muted-foreground sm:text-base">
          Choose a platform to see how the same post is shaped for it,
          approved once, scheduled everywhere.
        </p>

        {/* Platform tabs */}
        <div
          role="group"
          aria-label="Choose platform preview"
          className="mt-7 mb-5 flex flex-wrap justify-center gap-2"
        >
          {platforms.map((platform) => {
            const isActive = platform.id === activeId;
            return (
              <button
                key={platform.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveId(platform.id)}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${
                  isActive
                    ? "border-transparent bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-surface text-muted-foreground hover:text-foreground"
                }`}
              >
                {renderTabIcon(platform.id, isActive)}
                {platform.name}
              </button>
            );
          })}
        </div>

        {/* Layered card scene */}
        <div className="relative mx-auto h-[420px] w-full max-w-[620px] sm:h-[380px]">
          {platforms.map((platform, index) => {
            const fan = fanPositions[index];
            return (
              <div
                key={platform.id}
                aria-hidden="true"
                className={`absolute ${fan.className}`}
                style={{
                  transform: `translate(-50%, -50%) rotate(${fan.rotate}deg)`,
                }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{
                    opacity: 1,
                    y: shouldReduceMotion ? 0 : [0, -fan.amp, 0],
                  }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    opacity: { duration: 0.45, delay: index * 0.08 },
                    y: shouldReduceMotion
                      ? { duration: 0.3 }
                      : {
                          duration: fan.period,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: fan.delay,
                        },
                  }}
                  className="w-36 rounded-2xl border border-black/5 p-3 shadow-[0_16px_36px_rgba(25,20,35,0.14)] lg:w-44"
                  style={{ backgroundColor: platform.tint }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[#211D26]">{platform.icon}</span>
                    <span className="size-2 rounded-full bg-[#16A34A]" />
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#211D26]">{platform.name}</p>
                  <div className="mt-2.5 space-y-1.5">
                    <div className="h-2 w-4/5 rounded-full bg-black/10" />
                    <div className="h-2 w-3/5 rounded-full bg-black/10" />
                    <div className="h-2 w-2/3 rounded-full bg-black/10" />
                  </div>
                </motion.div>
              </div>
            );
          })}

          {/* Central preview card */}
          <div className="absolute top-1/2 left-1/2 z-20 w-[min(340px,90%)] -translate-x-1/2 -translate-y-1/2">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              data-testid="platform-preview-card"
              className="rounded-[20px] border border-border bg-surface p-4 shadow-[0_24px_50px_rgba(25,20,35,0.16)] sm:p-5"
            >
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
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">PostKore</span>
                  <span className="block text-[11px] whitespace-nowrap text-muted-foreground sm:text-xs">{active.meta}</span>
                </span>
                <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-semibold">
                  {active.icon}
                  {active.name}
                </span>
              </div>
              <div className="mt-3.5 min-h-[150px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <PreviewBody platformId={active.id} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-3.5 border-t border-border pt-3">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={active.id}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 300, damping: 20 }
                    }
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap sm:text-xs"
                  >
                    <span className="grid size-5 place-items-center rounded-full bg-[#DCFCE7] text-[#166534]">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="size-3">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    </span>
                    Approved · Scheduled {active.scheduleLabel}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Calendar strip */}
        <div aria-hidden="true" className="mt-4 flex flex-col items-center px-2 sm:px-3">
          <div className="grid w-full max-w-[480px] grid-cols-7 items-stretch gap-1 rounded-2xl border border-border bg-surface px-1.5 py-2 shadow-sm">
            {calendarDays.map((day) => (
              <span
                key={day.day}
                className={`rounded-xl px-1 py-2 text-center sm:py-2.5 ${
                  day.day === active.scheduleDay
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground"
                }`}
              >
                <span className="block text-[10px] font-semibold tracking-wide uppercase">
                  {day.day}
                </span>
                <span className="mt-0.5 block text-sm font-semibold">{day.date}</span>
              </span>
            ))}
          </div>
          <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-primary">
            <span className="size-1.5 rounded-full bg-primary" />
            {active.scheduleLabel.split(" ").slice(1).join(" ")}
          </span>
        </div>
      </div>
    </div>
  );
}
