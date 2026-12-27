import Image from "next/image";
import Link from "next/link";

export const LEGAL_PAGES = [
  { label: "Terms", href: "/terms", slug: "terms" },
  { label: "Privacy", href: "/privacy", slug: "privacy" },
  { label: "Cookies", href: "/cookies", slug: "cookies" },
  { label: "AI & Data", href: "/ai-policy", slug: "ai-policy" },
  { label: "Acceptable Use", href: "/acceptable-use", slug: "acceptable-use" },
  { label: "Data Deletion", href: "/data-deletion", slug: "data-deletion" },
  { label: "Security", href: "/security", slug: "security" },
] as const;

export function LegalPageLayout({
  activeSlug,
  title,
  summary,
  children,
}: {
  activeSlug: string;
  title: string;
  summary: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-50 border-b border-black/[0.08] bg-white">
        <div className="mx-auto flex h-[52px] w-full max-w-7xl items-center justify-between px-3 sm:px-4">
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
            <span className="text-base font-bold tracking-[-0.03em] whitespace-nowrap">
              PostKore
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex h-8 shrink-0 items-center rounded-full border border-black/[0.12] bg-white px-3.5 text-xs font-semibold whitespace-nowrap shadow-none transition-colors hover:border-primary/50"
          >
            Back
          </Link>
        </div>
      </header>

      <nav
        aria-label="Legal pages"
        className="border-b border-black/[0.08] bg-white"
      >
        <div className="mx-auto flex w-full max-w-7xl gap-1.5 overflow-x-auto px-3 py-2.5 [scrollbar-width:none] sm:px-4 [&::-webkit-scrollbar]:hidden">
          {LEGAL_PAGES.map((page) => {
            const isActive = page.slug === activeSlug;
            return (
              <Link
                key={page.slug}
                href={page.href}
                aria-current={isActive ? "page" : undefined}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shadow-none transition-colors ${
                  isActive
                    ? "bg-purple-50 text-purple-700"
                    : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground"
                }`}
              >
                {page.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <main className="mx-auto w-full max-w-3xl px-3 py-6 sm:px-4 sm:py-8">
        <p className="text-[11px] font-semibold tracking-[0.08em] text-primary uppercase">
          Trust &amp; Legal
        </p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {summary}
        </p>
        <p className="mt-2 text-xs font-medium text-muted-foreground">
          Last updated: December 27, 2026
        </p>

        <article
          data-app-card
          className="mt-5 space-y-6 rounded-2xl border border-black/[0.08] bg-white p-5 shadow-none sm:p-8"
        >
          {children}
        </article>

        <div className="mt-4 rounded-2xl border border-black/[0.08] bg-surface-accent px-4 py-3.5 text-xs leading-relaxed text-muted-foreground shadow-none">
          These policies describe PostKore as it works in the current
          preview build, including local workspace storage before live
          sign-in is enabled. They will be updated as features launch.
          Contact email to be added before public launch.
        </div>
      </main>

      <footer className="border-t border-black/[0.08] bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-3 py-4 sm:px-4">
          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Home
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Sign up
          </Link>
          {LEGAL_PAGES.map((page) => (
            <Link
              key={page.slug}
              href={page.href}
              aria-current={page.slug === activeSlug ? "page" : undefined}
              className={`text-sm underline-offset-4 hover:underline ${
                page.slug === activeSlug
                  ? "font-semibold text-primary"
                  : "font-medium text-muted-foreground hover:text-foreground"
              }`}
            >
              {page.label}
            </Link>
          ))}
        </div>
      </footer>
    </div>
  );
}

export function LegalSection({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-base font-semibold tracking-tight">
        {number}. {title}
      </h2>
      <div className="mt-2 space-y-2.5 text-sm leading-relaxed text-foreground/90 sm:text-[15px]">
        {children}
      </div>
    </section>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
