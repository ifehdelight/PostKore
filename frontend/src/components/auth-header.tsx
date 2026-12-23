import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function AuthHeader({
  switchLabel,
  switchHref,
}: {
  switchLabel: string;
  switchHref: string;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-12 w-full max-w-7xl items-center justify-between px-3 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2"
          aria-label="PostKore home"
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
          <span className="text-base font-bold tracking-[-0.03em] whitespace-nowrap sm:text-lg">
            PostKore
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle variant="auth" />
          <Link
            href={switchHref}
            className="inline-flex h-8 cursor-pointer items-center rounded-full border border-black/10 bg-surface px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors hover:border-primary/50 dark:border-white/15"
          >
            {switchLabel}
          </Link>
        </div>
      </div>
    </header>
  );
}
