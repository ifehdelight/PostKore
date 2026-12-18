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
      className="scroll-mt-20"
    >
      <div className="mx-auto grid w-full max-w-5xl gap-12 px-6 py-20 sm:py-24 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <div className="lg:sticky lg:top-28">
            <h2
              id="capabilities-heading"
              className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
            >
              Everything around the post, handled
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              PostKore is more than a caption generator. It brings creation,
              planning, publishing, and learning together — with you in
              control throughout.
            </p>
          </div>
        </Reveal>
        <Reveal>
          <ul className="divide-y divide-border">
            {capabilities.map((capability) => (
              <li key={capability.title} className="flex gap-5 py-6 first:pt-0">
                <span
                  aria-hidden="true"
                  className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"
                >
                  {capability.icon}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{capability.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted-foreground">
                    {capability.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
