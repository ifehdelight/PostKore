"use client";

import { motion } from "motion/react";
import Image from "next/image";
import type { ReactNode } from "react";

function XIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-5">
      <path d="M17.9 3H21l-6.78 7.74L22.2 21h-6.24l-4.89-6.38L5.47 21H2.34l7.25-8.28L2.8 3h6.4l4.42 5.84L17.9 3zm-1.1 16.13h1.72L8.28 4.77H6.44L16.8 19.13z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="size-6"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-6">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.87.27-1.5 1.6-1.5H16V4.9c-.28-.04-1.2-.13-2.3-.13-2.27 0-3.83 1.4-3.83 3.95V11H7.5v3h2.37v7h3.63z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-6">
      <path d="M6.94 8.5H4V20h2.94zM5.47 7.1a1.72 1.72 0 1 0 0-3.44 1.72 1.72 0 0 0 0 3.44zM20 13.42c0-3.28-1.75-4.82-4.08-4.82-1.88 0-2.72 1.04-3.2 1.77V8.5H9.78V20h2.94v-6.1c0-1.63.77-2.6 2.1-2.6 1.22 0 1.94.82 1.94 2.6V20H20z" />
    </svg>
  );
}

function ThreadsIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className="size-6"
    >
      <path d="M12 3.5c4.8 0 8.5 3.4 8.5 8.2 0 4.4-3.2 7.8-7.4 7.8-3.5 0-6-2-6-4.9 0-2.7 2.1-4.7 4.8-4.7 2.2 0 3.9 1.5 3.9 3.6 0 1.8-1.2 3.1-2.8 3.1-1.3 0-2.2-.9-2.2-2.1" />
      <path d="M12.2 10.2c.3 3.2 1 5.8 2.3 8" />
    </svg>
  );
}

const platforms: { label: string; icon: ReactNode; angle: number }[] = [
  { label: "X", icon: <XIcon />, angle: -90 },
  { label: "Instagram", icon: <InstagramIcon />, angle: -18 },
  { label: "LinkedIn", icon: <LinkedInIcon />, angle: 54 },
  { label: "Facebook", icon: <FacebookIcon />, angle: 126 },
  { label: "Threads", icon: <ThreadsIcon />, angle: 198 },
];

const ORBIT_DURATION = 60;

export function HeroVisual() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-105">
      {/* Orbital rings */}
      <div className="absolute inset-0 rounded-full border border-border" />
      <div className="absolute inset-[17%] rounded-full border border-border/70" />

      {/* Orbiting platform icons (counter-rotated so they stay upright) */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, rotate: 0 }}
        animate={{ opacity: 1, rotate: 360 }}
        transition={{
          opacity: { duration: 0.6, delay: 0.15 },
          rotate: { duration: ORBIT_DURATION, repeat: Infinity, ease: "linear" },
        }}
      >
        {platforms.map((platform) => {
          const rad = (platform.angle * Math.PI) / 180;
          const left = 50 + 50 * Math.cos(rad);
          const top = 50 + 50 * Math.sin(rad);
          return (
            <div
              key={platform.label}
              className="absolute"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              <motion.div
                className="grid size-12 place-items-center rounded-2xl border border-border bg-surface text-foreground shadow-sm sm:size-14"
                animate={{ rotate: -360 }}
                transition={{
                  duration: ORBIT_DURATION,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                {platform.icon}
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      {/* Centre P tile */}
      <div className="absolute inset-0 grid place-items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
          transition={{
            opacity: { duration: 0.5 },
            scale: { duration: 0.5 },
            y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
          }}
          className="relative size-40 sm:size-48"
        >
          <div className="size-full overflow-hidden rounded-[24%] shadow-2xl">
            <Image
              src="/brand/app-icons/icon-512.png"
              alt=""
              width={512}
              height={512}
              className="size-full object-cover"
              priority
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
