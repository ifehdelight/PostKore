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
      className="scroll-mt-20 border-y border-border bg-surface"
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
        <Reveal>
          <h2
            id="how-it-works-heading"
            className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          >
            How it works
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            PostKore guides every post through one clear workflow — and keeps
            you in control from the first idea to the final approval.
          </p>
        </Reveal>
        <Reveal>
          <div className="relative mt-14">
            <div
              aria-hidden="true"
              className="absolute top-5 right-[10%] left-[10%] hidden h-px bg-border lg:block"
            />
            <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <span
                    aria-hidden="true"
                    className="relative z-10 grid size-10 place-items-center rounded-full border border-primary/25 bg-surface text-sm font-semibold text-primary"
                  >
                    {index + 1}
                  </span>
                  <h3 className="mt-5 text-base font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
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
