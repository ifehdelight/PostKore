import { Reveal } from "@/components/reveal";

const steps = [
  {
    title: "Start with an idea",
    body: "Bring a goal, a rough thought, or a draft you would like help refining. Choose the platform first, so the content fits where it is going.",
  },
  {
    title: "Draft with AI",
    body: "Generate a post from scratch or improve your writing, with help from an AI Persona that progressively learns your preferences and voice.",
  },
  {
    title: "Edit and preview",
    body: "Shape every word yourself. Review, edit, or reject generated content, and preview how it will look on the platform.",
  },
  {
    title: "Approve, schedule, or publish",
    body: "Nothing is published without your approval. Schedule it for later, or publish when you are ready.",
  },
  {
    title: "Learn and improve",
    body: "Follow performance over time and carry what you learn into the next idea — the loop starts again, with you in control.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20 border-b border-border bg-surface"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <div className="grid gap-5 md:grid-cols-[0.85fr_1.15fr] md:items-end">
            <h2
              id="how-it-works-heading"
              className="max-w-[12ch] text-3xl font-semibold tracking-[-0.04em] text-balance sm:text-4xl"
            >
              A thoughtful process, start to finish.
            </h2>
            <p className="max-w-xl text-base leading-7 text-muted-foreground md:justify-self-end sm:text-lg sm:leading-8">
              PostKore brings the moving parts together without taking the
              decisions away from you.
            </p>
          </div>
        </Reveal>
        <Reveal>
          <div className="relative mt-12 sm:mt-16">
            <div
              aria-hidden="true"
              className="absolute top-[1.15rem] right-[8%] left-[8%] hidden h-px bg-border lg:block"
            />
            <ol className="relative grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-5">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <span
                    aria-hidden="true"
                    className="relative z-10 grid size-10 place-items-center rounded-full border border-primary/20 bg-surface text-sm font-semibold text-primary shadow-[0_0_0_7px_var(--surface)]"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 text-base font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
