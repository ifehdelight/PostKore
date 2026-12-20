import { Reveal } from "@/components/reveal";

function CheckGlyph({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function SparkleGlyph({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z" />
    </svg>
  );
}

function IdeaMockup() {
  return (
    <>
      <div className="absolute bottom-20 left-0 w-52 rotate-[-7deg] rounded-xl border border-black/5 bg-surface p-3 shadow-[0_14px_30px_rgba(25,20,35,0.10)] dark:border-white/10">
        <div className="flex flex-wrap gap-1.5">
          {["LinkedIn", "X", "Instagram"].map((platform) => (
            <span
              key={platform}
              className="inline-flex items-center rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground"
            >
              {platform}
            </span>
          ))}
        </div>
      </div>
      <div className="absolute bottom-3 left-8 w-60 rotate-[-2deg] rounded-xl border border-black/5 bg-surface p-3.5 shadow-[0_18px_36px_rgba(25,20,35,0.14)] dark:border-white/10">
        <p className="text-[10px] font-semibold tracking-wide text-primary uppercase">
          Rough thought
        </p>
        <p className="mt-1.5 text-xs leading-relaxed">
          Share why we built approval-first posting
        </p>
      </div>
    </>
  );
}

function DraftMockup() {
  return (
    <>
      <div className="absolute top-2 right-1 w-48 rotate-[6deg] rounded-xl border border-black/5 bg-surface p-3 shadow-[0_14px_30px_rgba(25,20,35,0.10)] dark:border-white/10">
        <div className="flex items-center gap-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <SparkleGlyph className="size-3.5" />
          </span>
          <span>
            <span className="block text-xs font-semibold">AI Persona</span>
            <span className="block text-[11px] text-muted-foreground">
              Direct, founder voice
            </span>
          </span>
        </div>
      </div>
      <div className="absolute bottom-3 left-3 w-60 rotate-[-3deg] rounded-xl border border-black/5 bg-surface p-3.5 shadow-[0_18px_36px_rgba(25,20,35,0.14)] dark:border-white/10">
        <p className="text-[11px] font-semibold text-primary">Draft for LinkedIn</p>
        <p className="mt-1.5 text-xs leading-relaxed">
          Something new is on its way. We have been putting care into every
          detail.
        </p>
        <div className="mt-2.5 space-y-1.5">
          <div className="h-1.5 w-4/5 rounded-full bg-foreground/10" />
          <div className="h-1.5 w-3/5 rounded-full bg-foreground/10" />
        </div>
      </div>
    </>
  );
}

function EditMockup() {
  return (
    <>
      <div className="absolute top-3 left-1/2 w-64 max-w-[90%] -translate-x-1/2 rotate-[-2deg] rounded-full border border-black/5 bg-surface p-1.5 shadow-[0_14px_30px_rgba(25,20,35,0.10)] dark:border-white/10">
        <div className="flex items-center gap-1.5">
          <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground">
            Edit
          </span>
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">
            Regenerate
          </span>
          <span className="rounded-full bg-[#FEF3F2] px-2.5 py-1 text-[10px] font-semibold text-[#B42332] dark:bg-[#3A1E22] dark:text-[#FFA8B5]">
            Reject
          </span>
        </div>
      </div>
      <div className="absolute bottom-3 left-1/2 w-60 max-w-[88%] -translate-x-1/2 rotate-[2deg] rounded-xl border border-black/5 bg-surface p-3.5 shadow-[0_18px_36px_rgba(25,20,35,0.14)] dark:border-white/10">
        <div className="flex items-center gap-2">
          <span className="size-6 shrink-0 overflow-hidden rounded-[24%]">
            <span className="block size-full bg-primary" />
          </span>
          <span className="text-xs font-semibold">PostKore</span>
          <span className="ml-auto rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
            Preview
          </span>
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-foreground/10" />
          <div className="h-1.5 w-4/5 rounded-full bg-foreground/10" />
          <div className="h-1.5 w-3/5 rounded-full bg-foreground/10" />
        </div>
      </div>
    </>
  );
}

function ApproveMockup() {
  return (
    <>
      <div className="absolute top-4 left-1/2 flex -translate-x-1/2 rotate-[-2deg] items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1.5 shadow-[0_10px_24px_rgba(25,20,35,0.10)] dark:bg-[#123524]">
        <span className="text-[#166534] dark:text-[#86EFAC]">
          <CheckGlyph />
        </span>
        <span className="text-xs font-semibold whitespace-nowrap text-[#166534] dark:text-[#86EFAC]">
          Approved by you
        </span>
      </div>
      <div className="absolute bottom-3 left-1/2 flex w-60 max-w-[88%] -translate-x-1/2 rotate-[2deg] items-center gap-2.5 rounded-xl border border-black/5 bg-surface p-3.5 shadow-[0_18px_36px_rgba(25,20,35,0.14)] dark:border-white/10">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="size-4"
          >
            <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
        </span>
        <span>
          <span className="block text-sm font-semibold whitespace-nowrap">
            Wed, 9:00 AM
          </span>
          <span className="block text-[11px] text-muted-foreground">Ready</span>
        </span>
      </div>
    </>
  );
}

function LearnMockup() {
  return (
    <>
      <div className="absolute bottom-10 left-2 w-48 rotate-[-6deg] rounded-xl border border-black/5 bg-surface p-3.5 shadow-[0_14px_30px_rgba(25,20,35,0.10)] dark:border-white/10">
        <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
          Top format
        </p>
        <p className="mt-1 text-xs font-semibold">Founder stories</p>
        <div className="mt-3 flex h-9 items-end gap-1.5" aria-hidden="true">
          {[40, 65, 50, 85, 70].map((height, index) => (
            <span
              key={index}
              className="w-3 rounded-sm bg-primary/70"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>
      <div className="absolute right-2 bottom-3 flex w-44 rotate-[4deg] items-center gap-2 rounded-xl border border-black/5 bg-surface p-3 shadow-[0_18px_36px_rgba(25,20,35,0.14)] dark:border-white/10">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
          <SparkleGlyph className="size-3.5" />
        </span>
        <span className="text-xs font-semibold whitespace-nowrap">Next idea ready</span>
      </div>
    </>
  );
}

const steps = [
  {
    number: "01",
    title: "Start with an idea",
    body: "Bring a goal, a rough thought, or a draft you would like help refining. Choose the platform first, so the content fits where it is going.",
    tintClass: "bg-[#EEF4FB] dark:bg-[#1E2A38]",
    mockup: <IdeaMockup />,
    className: "",
  },
  {
    number: "02",
    title: "Draft with AI",
    body: "Generate a post from scratch or improve your writing, with help from an AI Persona that progressively learns your preferences and voice.",
    tintClass: "bg-[#EDF7F0] dark:bg-[#1C2E26]",
    mockup: <DraftMockup />,
    className: "",
  },
  {
    number: "03",
    title: "Edit and preview",
    body: "Shape every word yourself. Review, edit, or reject generated content, and preview how it will look on the platform.",
    tintClass: "bg-[#F2EFFB] dark:bg-[#272038]",
    mockup: <EditMockup />,
    className: "",
  },
  {
    number: "04",
    title: "Approve, schedule, or publish",
    body: "Nothing is published without your approval. Schedule it for later, or publish when you are ready.",
    tintClass: "bg-[#FBF4E6] dark:bg-[#2E2618]",
    mockup: <ApproveMockup />,
    className: "",
  },
  {
    number: "05",
    title: "Learn and improve",
    body: "Follow performance over time and carry what you learn into the next idea, the loop starts again, with you in control.",
    tintClass: "bg-[#EEF2FA] dark:bg-[#212A3A]",
    mockup: <LearnMockup />,
    className: "md:col-span-2",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20 overflow-hidden border-b border-border bg-surface"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
            <h2
              id="how-it-works-heading"
              className="text-3xl font-semibold tracking-[-0.04em] text-balance sm:text-4xl"
            >
              A thoughtful process, start to finish.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              PostKore brings the moving parts together without taking the
              decisions away from you.
            </p>
          </div>
        </Reveal>
        <Reveal>
          <ol className="grid gap-5 md:grid-cols-2">
            {steps.map((step) => (
              <li key={step.number} className={step.className}>
                <article
                  className={`relative flex h-full flex-col overflow-hidden rounded-3xl border border-black/5 p-6 pt-7 pb-0 dark:border-white/10 sm:p-7 sm:pb-0 ${step.tintClass}`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(0,0,0,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.035)_1px,transparent_1px)] [background-size:28px_28px] dark:[background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)]"
                  />
                  <div className="relative z-10">
                    <span className="inline-flex rounded-full bg-surface/70 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground">
                      {step.number}
                    </span>
                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {step.body}
                    </p>
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative mt-6 min-h-[180px] flex-1 overflow-hidden select-none sm:min-h-[200px]"
                  >
                    {step.mockup}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
