import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";

export const appCardClassName =
  "rounded-2xl border border-[rgba(15,10,40,0.08)] bg-surface p-4 shadow-none sm:rounded-3xl";

export const appInnerRowClassName =
  "rounded-2xl border border-[rgba(15,10,40,0.08)] bg-background px-4 py-3.5 shadow-none";

export function AppPageShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {intro}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function AppEmptyState({
  heading,
  body,
  actionLabel,
  actionHref,
}: {
  heading: string;
  body: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <section data-app-card className={appCardClassName}>
      <h2 className="text-base font-semibold">{heading}</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
        {body}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <Plus aria-hidden="true" className="size-4 shrink-0" />
          {actionLabel}
          <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
        </Link>
      )}
    </section>
  );
}

export function AppBulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-2.5">
      {items.map((item) => (
        <li
          key={item}
          className={`${appInnerRowClassName} flex items-start gap-2.5 text-sm leading-relaxed`}
        >
          <span
            aria-hidden="true"
            className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
