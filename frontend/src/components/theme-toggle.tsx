"use client";

import { Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

export function ThemeToggle({
  variant = "landing",
}: {
  variant?: "landing" | "auth";
}) {
  const [isDark, setIsDark] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    setIsMounted(true);
  }, []);

  function toggleTheme() {
    const nextIsDark = !isDark;
    document.documentElement.classList.toggle("dark", nextIsDark);
    try {
      localStorage.setItem("postkore-theme", nextIsDark ? "dark" : "light");
    } catch {
      // Storage can be unavailable (e.g. private browsing); the class toggle still applies.
    }
    setIsDark(nextIsDark);
  }

  const className =
    variant === "auth"
      ? "grid size-8 cursor-pointer place-items-center rounded-full border border-black/10 bg-surface text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground dark:border-white/15"
      : "grid size-9 cursor-pointer place-items-center rounded-full border border-black/[0.06] bg-surface text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground dark:border-white/10";

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={isMounted ? isDark : undefined}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={className}
    >
      {isMounted && isDark ? (
        <Sun aria-hidden="true" className="size-4.5" />
      ) : (
        <Moon aria-hidden="true" className="size-4.5" />
      )}
    </motion.button>
  );
}
