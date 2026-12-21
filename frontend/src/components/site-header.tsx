"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinks = [
  { label: "Features", href: "#capabilities" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "#faq" },
];

export function SiteHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);

  // Scrollspy: highlight the nav link for the section in the middle of the viewport.
  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-full transition-opacity duration-300 ${
          isScrolled ? "bg-background/70 opacity-100 backdrop-blur-xl" : "opacity-0"
        }`}
      />
      <div className="relative w-full px-1.5 pb-2 sm:px-3">
        <div
          className={`mt-1.5 flex h-12 items-center gap-4 rounded-[20px] px-2.5 transition-[background-color,box-shadow,border-color] duration-300 sm:px-3 lg:gap-6 ${
            isScrolled
              ? "border border-primary/15 bg-surface-accent-soft/85 shadow-[0_16px_40px_rgba(66,48,145,0.14)] backdrop-blur-xl"
              : "border border-transparent bg-transparent"
          }`}
        >
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2"
            aria-label="PostKore home"
          >
            <span
              aria-hidden="true"
              className="block size-9 shrink-0 overflow-hidden rounded-[24%] shadow-sm"
            >
              <Image
                src="/brand/app-icons/icon-192.png"
                alt=""
                width={36}
                height={36}
                className="size-full object-cover"
              />
            </span>
            <span className="text-base font-bold tracking-[-0.03em] whitespace-nowrap sm:text-lg">
              PostKore
            </span>
          </Link>

          <nav aria-label="Primary" className="mx-auto hidden shrink-0 lg:block">
            <div className="inline-flex items-center gap-1 rounded-full border border-primary/10 bg-surface p-1">
              {navLinks.map((link) => {
                const isActive = activeHref === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "true" : undefined}
                    className={`group inline-flex h-8 cursor-pointer items-center rounded-full px-3 text-[13px] font-medium transition-colors ${
                      isActive
                        ? "bg-surface-muted text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="relative block h-[1.25em] overflow-hidden leading-[1.25em]">
                      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
                        {link.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-full block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full"
                      >
                        {link.label}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
            <Link
              href="/login"
              className="hidden h-8 cursor-pointer items-center rounded-full px-3 text-[13px] font-semibold whitespace-nowrap text-foreground/80 transition-colors hover:bg-surface hover:text-foreground lg:inline-flex"
            >
              Log in
            </Link>
            <ThemeToggle />
            <Link
              href="/signup"
              className="group inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-2.5 text-[13px] font-semibold whitespace-nowrap text-primary-foreground shadow-sm transition-[box-shadow,transform,background-color] duration-200 hover:-translate-y-px hover:bg-primary-hover hover:shadow-md active:translate-y-0 active:scale-[0.98] sm:px-3"
            >
              Sign up
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
