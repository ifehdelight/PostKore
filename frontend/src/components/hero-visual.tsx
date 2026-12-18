"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import type { MouseEvent, ReactNode } from "react";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  XIcon,
} from "@/components/platform-icons";

const platforms: { label: string; icon: ReactNode; angle: number }[] = [
  { label: "X", icon: <XIcon className="size-6 text-foreground" />, angle: -90 },
  { label: "Instagram", icon: <InstagramIcon />, angle: -18 },
  { label: "LinkedIn", icon: <LinkedInIcon />, angle: 54 },
  { label: "Facebook", icon: <FacebookIcon />, angle: 126 },
  { label: "Threads", icon: <ThreadsIcon className="size-7 text-foreground" />, angle: 198 },
];

const ORBIT_DURATION = 50;

export function HeroVisual() {
  const shouldReduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 60, damping: 18 });
  const springY = useSpring(pointerY, { stiffness: 60, damping: 18 });
  const tiltX = useTransform(springY, [-1, 1], [8, -8]);
  const tiltY = useTransform(springX, [-1, 1], [-8, 8]);
  const ringX = useTransform(springX, [-1, 1], [-12, 12]);
  const ringY = useTransform(springY, [-1, 1], [-10, 10]);

  function handlePointerMove(event: MouseEvent<HTMLDivElement>) {
    if (shouldReduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      aria-hidden="true"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative mx-auto aspect-square w-full max-w-115"
    >
      {/* Soft brand glow behind the visual */}
      <div className="absolute inset-10 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute top-6 right-8 size-40 rounded-full bg-primary/15 blur-2xl" />

      {/* Orbital rings */}
      <div className="absolute inset-0 rounded-full border border-primary/25" />
      <div className="absolute inset-[16%] rounded-full border border-dashed border-primary/30" />

      {/* Orbiting platform icons, parallax-shifted as one layer */}
      <motion.div style={{ x: ringX, y: ringY }} className="absolute inset-0">
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, rotate: 0 }}
          animate={{ opacity: 1, rotate: 360 }}
          transition={{
            opacity: { duration: 0.6, delay: 0.2 },
            rotate: { duration: ORBIT_DURATION, repeat: Infinity, ease: "linear" },
          }}
        >
          {platforms.map((platform, index) => {
            const rad = (platform.angle * Math.PI) / 180;
            const left = 50 + 50 * Math.cos(rad);
            const top = 50 + 50 * Math.sin(rad);
            const entranceDelay = 0.3 + index * 0.09;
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
                {/* Counter-rotation keeps icons upright while they orbit */}
                <motion.div
                  className="size-14 sm:size-16"
                  initial={{ opacity: 0, scale: 0.6, rotate: 0 }}
                  animate={{ opacity: 1, scale: 1, rotate: -360 }}
                  transition={{
                    opacity: { duration: 0.4, delay: entranceDelay },
                    scale: {
                      duration: 0.45,
                      delay: entranceDelay,
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                    },
                    rotate: {
                      duration: ORBIT_DURATION,
                      repeat: Infinity,
                      ease: "linear",
                      delay: entranceDelay,
                    },
                  }}
                >
                  <motion.div
                    className="size-full"
                    animate={{ y: [0, -7, 0] }}
                    transition={{
                      duration: 3.2 + index * 0.35,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: index * 0.4,
                    }}
                  >
                    <div className="grid size-full place-items-center rounded-[20px] bg-white shadow-[0_14px_35px_rgba(25,20,35,0.14)] ring-1 ring-black/5 dark:bg-surface dark:ring-white/10">
                      {platform.icon}
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </motion.div>

      {/* Centre logo tile: pointer tilt outside, gentle float inside */}
      <div className="absolute inset-0 grid place-items-center">
        <motion.div
          style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1, y: [0, -12, 0] }}
            transition={{
              opacity: { duration: 0.5 },
              scale: { duration: 0.55, type: "spring", stiffness: 160, damping: 20 },
              y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
            }}
            className="size-40 sm:size-48"
          >
            <div className="size-full overflow-hidden rounded-[24%] shadow-[0_35px_70px_rgba(108,77,255,0.35)]">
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
        </motion.div>
      </div>
    </div>
  );
}
