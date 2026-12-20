import { PlatformDemo } from "@/components/platform-demo";
import { Reveal } from "@/components/reveal";

function SparklesIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-6">
      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z" />
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
      <path d="M5 16l.7 1.8L7.5 18.5l-1.8.7L5 21l-.7-1.8L2.5 18.5l1.8-.7L5 16z" />
    </svg>
  );
}

function PersonaIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-6">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-6">
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

function LibraryIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-6">
      <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5v-15z" />
      <path d="M4 19.5A1.5 1.5 0 0 1 5.5 18H19v3H5.5A1.5 1.5 0 0 1 4 19.5z" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-6">
      <path d="M21 3L10.5 13.5" />
      <path d="M21 3l-6.8 18-3.7-7.5L3 9.8 21 3z" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-6">
      <path d="M4 4v16h16" />
      <path d="M8 16v-5M12 16V8M16 16v-7M20 16V6" />
    </svg>
  );
}

const capabilities = [
  {
    icon: <SparklesIcon />,
    title: "Create in your voice",
    body: "Start from an idea, a rough draft, or scattered thoughts. Choose the platform first, then generate or refine content that is shaped for it — never blindly copied everywhere.",
  },
  {
    icon: <PersonaIcon />,
    title: "An AI Persona you control",
    body: "PostKore progressively learns your writing style, interests, and audience. You can inspect, correct, or delete what it remembers — and reset it at any time.",
  },
  {
    icon: <CalendarIcon />,
    title: "Plan ahead with Calendar",
    body: "See what is coming up in month, week, or agenda views, filter by platform or status, and move scheduled content around without losing track of it.",
  },
  {
    icon: <LibraryIcon />,
    title: "Library and media in one place",
    body: "Drafts, generated content, reusable pieces, and media assets live together — searchable, organised into collections, and ready to reuse across posts.",
  },
  {
    icon: <SendIcon />,
    title: "Platform-ready publishing",
    body: "Generate platform-specific versions from one idea, review each one independently, and approve before anything is scheduled or published.",
  },
  {
    icon: <ChartIcon />,
    title: "Learn from performance",
    body: "Follow how your content performs over time and turn those patterns into your next idea — steadily, without the noise.",
  },
];

export function Capabilities() {
  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="scroll-mt-20 border-b border-border"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 pt-20 pb-10 sm:px-8 sm:pt-28 sm:pb-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
        <div>
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <h2
                id="capabilities-heading"
                className="max-w-[11ch] text-3xl font-semibold tracking-[-0.045em] text-balance sm:text-4xl"
              >
                More room to make it yours.
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Your ideas, drafts, media, and publishing plans belong in one
                considered workflow — not scattered across tabs.
              </p>
            </div>
          </Reveal>
        </div>
        <Reveal>
          <div>
            <article className="overflow-hidden rounded-[1.75rem] border border-border bg-surface shadow-[0_16px_44px_rgba(31,23,56,0.06)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-7">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                    <SparklesIcon />
                  </span>
                  <h3 className="text-sm font-semibold">Example writing workspace</h3>
                </div>
                <span className="rounded-full bg-surface-accent px-3 py-1 text-xs font-semibold text-primary">
                  You approve every change
                </span>
              </div>
              <div className="grid gap-px bg-border sm:grid-cols-2">
                <div className="bg-surface p-5 sm:p-7">
                  <p className="text-xs font-semibold text-muted-foreground">Your original</p>
                  <p className="mt-4 text-[15px] leading-7 text-foreground">
                    We&apos;ve been working on something new. Can&apos;t wait to share
                    it with you next week.
                  </p>
                  <p className="mt-5 text-xs text-muted-foreground">Kept as written</p>
                </div>
                <div className="bg-surface p-5 sm:p-7">
                  <p className="text-xs font-semibold text-primary">AI suggestion</p>
                  <p className="mt-4 text-[15px] leading-7 text-foreground">
                    Something new is on its way. We&apos;ve been putting care into
                    every detail — and can&apos;t wait to show you next week.
                  </p>
                  <p className="mt-5 text-xs text-muted-foreground">Review before keeping</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 bg-surface-muted/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <p className="text-sm text-muted-foreground">
                  Your writing stays intact until you choose otherwise.
                </p>
                <span className="inline-flex min-h-10 items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground">
                  Original remains available
                </span>
              </div>
            </article>
            <ul className="mt-5 divide-y divide-border">
              {capabilities.slice(1).map((capability) => (
                <li key={capability.title} className="flex gap-4 py-5 first:pt-5">
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-accent text-primary"
                  >
                    {capability.icon}
                  </span>
                  <div className="pt-0.5">
                    <h3 className="text-base font-semibold tracking-tight">{capability.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground sm:text-[15px]">
                      {capability.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
      <div className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28">
        <Reveal>
          <PlatformDemo />
        </Reveal>
      </div>
    </section>
  );
}
