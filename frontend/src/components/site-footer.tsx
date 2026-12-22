"use client";

import { ArrowRight, ArrowUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const productLinks = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Workspace & editing", href: "/#writing-workspace" },
  { label: "AI Persona", href: "/#capabilities" },
  { label: "Calendar & Library", href: "/#capabilities" },
  { label: "Platform preview", href: "/#platforms" },
  { label: "Pricing", href: "/#pricing" },
];

const platformLabels = [
  "X",
  "Instagram Professional",
  "LinkedIn",
  "Facebook Pages",
  "Threads",
];

const resourceLinks = [
  { label: "FAQ", href: "/#faq" },
  { label: "Starter, Creator, Pro", href: "/#pricing" },
  { label: "Log in", href: "/login" },
  { label: "Sign up", href: "/signup" },
];

const trustLinks = [
  { label: "AI Persona & data controls", href: "/#faq" },
  { label: "Platform permissions", href: "/#platforms" },
];

const trustChips = [
  "Approval-first",
  "Original drafts intact",
  "AI Persona you control",
];

const linkClassName =
  "inline-block py-1 text-sm leading-[1.4] text-foreground/80 transition-colors hover:text-primary";
const headingClassName =
  "mb-3.5 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase";

export function SiteFooter() {
  const year = new Date().getFullYear();

  function handleBackToTop() {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <footer className="mt-6 mb-6 overflow-x-clip sm:mt-8 sm:mb-10">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[rgba(15,10,40,0.08)] bg-[#F5F4F8] shadow-none dark:border-[rgba(255,255,255,0.10)] dark:bg-[#14131D]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(45deg,rgba(0,0,0,0.032)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.032)_1px,transparent_1px,transparent_26px)] [mask-image:linear-gradient(to_bottom,black,transparent_30%,transparent_70%,black)] dark:[background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px)]"
          />

          <div className="relative z-[1] flex flex-col gap-7 border-b border-black/[0.06] px-5 pt-8 pb-7 dark:border-white/10 sm:px-8 sm:pt-10 lg:px-10 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <Link href="/" className="flex items-center gap-2" aria-label="PostKore home">
                <span
                  aria-hidden="true"
                  className="block size-8 shrink-0 overflow-hidden rounded-[24%]"
                >
                  <Image
                    src="/brand/app-icons/icon-192.png"
                    alt=""
                    width={32}
                    height={32}
                    className="size-full object-cover"
                  />
                </span>
                <span className="text-lg font-bold tracking-[-0.03em]">PostKore</span>
              </Link>
              <p className="mt-3 max-w-sm text-sm leading-[1.6] text-muted-foreground">
                Plan, draft, and schedule across your platforms in one calm
                workspace. Nothing goes live until you approve it.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {trustChips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center rounded-full border border-black/[0.06] bg-white px-2.5 py-1 text-[11px] font-medium shadow-none dark:border-white/10 dark:bg-[#2C2938]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="w-full shrink-0 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-none dark:border-white/10 dark:bg-[#2C2938] lg:w-80">
              <p className="text-xs font-medium text-muted-foreground">
                Start on your terms
              </p>
              <p className="mt-1.5 text-sm leading-relaxed">
                Try the writing workspace and keep full control of every post.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/signup"
                  className="group inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors duration-200 hover:bg-primary-hover"
                >
                  Sign up
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
                <Link
                  href="/#pricing"
                  className="inline-flex h-9 cursor-pointer items-center rounded-full border border-black/10 px-4 text-sm font-medium whitespace-nowrap transition-colors duration-200 hover:border-primary/50 dark:border-white/15"
                >
                  Pricing
                </Link>
              </div>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="relative z-[1] px-5 py-7 sm:px-8 lg:px-10"
          >
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
              <div>
                <h3 className={headingClassName}>Product</h3>
                <ul className="space-y-1">
                  {productLinks.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className={linkClassName}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={headingClassName}>Platforms</h3>
                <ul className="space-y-1">
                  {platformLabels.map((label) => (
                    <li key={label} className={linkClassName}>
                      {label}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  Sources: GitHub, GitLab, Google Drive
                </p>
              </div>
              <div>
                <h3 className={headingClassName}>Resources</h3>
                <ul className="space-y-1">
                  {resourceLinks.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className={linkClassName}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={headingClassName}>Trust &amp; Legal</h3>
                <ul className="space-y-1">
                  {trustLinks.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className={linkClassName}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </nav>

          <div className="relative z-[1] px-5 pb-6 sm:px-8 lg:px-10">
            <p className="rounded-2xl border border-black/[0.06] bg-white/60 px-4 py-3 text-xs leading-[1.55] text-muted-foreground dark:border-white/10 dark:bg-white/5">
              Available actions depend on each platform&apos;s current API,
              permissions, and account eligibility. Instagram Professional
              supports Business and Creator accounts. Facebook publishing
              supports Pages, not personal profiles. GitHub, GitLab, and Google
              Drive are connected workspace sources.
            </p>
          </div>

          <div className="relative z-[1] flex flex-col gap-3 border-t border-black/[0.06] px-5 pt-4 pb-2 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
            <p className="text-sm text-muted-foreground">
              © {year} PostKore. All rights reserved.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBackToTop}
                aria-label="Back to top"
                className="grid size-8 cursor-pointer place-items-center rounded-full border border-black/[0.06] bg-white text-muted-foreground shadow-none transition-colors hover:border-primary/50 hover:text-primary dark:border-white/10 dark:bg-[#2C2938]"
              >
                <ArrowUp aria-hidden="true" className="size-4 shrink-0" />
              </button>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none relative z-0 mt-3 -mb-[0.06em] overflow-hidden text-center text-[clamp(3.6rem,18vw,11rem)] leading-[0.78] font-bold tracking-[-0.04em] whitespace-nowrap text-[rgba(15,10,40,0.045)] select-none [mask-image:linear-gradient(to_bottom,rgba(0,0,0,1)_30%,rgba(0,0,0,0)_100%)] dark:text-[rgba(255,255,255,0.04)]"
          >
            PostKore
          </div>
        </div>
      </div>
    </footer>
  );
}
