import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight"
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
          PostKore
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <nav aria-label="Account" className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-surface"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              Sign up
            </Link>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
