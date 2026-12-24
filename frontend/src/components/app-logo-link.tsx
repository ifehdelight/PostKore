"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Header logo: navigates to /app/home, or smoothly scrolls to the top when
// the visitor is already on the homepage.
export function AppLogoLink() {
  const pathname = usePathname();

  return (
    <Link
      href="/app/home"
      aria-label="PostKore home"
      onClick={(event) => {
        if (pathname === "/app/home") {
          event.preventDefault();
          const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        }
      }}
      className="flex shrink-0 items-center gap-2"
    >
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
      <span className="text-base font-bold tracking-[-0.03em] whitespace-nowrap">
        PostKore
      </span>
    </Link>
  );
}
