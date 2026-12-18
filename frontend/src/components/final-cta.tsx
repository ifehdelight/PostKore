import Link from "next/link";
import { Reveal } from "@/components/reveal";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="pb-20 sm:pb-24">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.75rem] border border-primary/15 bg-surface-accent px-6 py-12 sm:px-12 sm:py-16">
            <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-primary">
                  Your next post starts here
                </p>
                <h2
                  id="final-cta-heading"
                  className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-balance sm:text-4xl"
                >
                  Make room for the work you want to share.
                </h2>
                <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  Bring your ideas, shape them into posts, and stay in control
                  from draft to approval.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="group inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-sm transition-[box-shadow,transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-md active:translate-y-0 active:scale-[0.98]"
                >
                  Start for free
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4.5 transition-transform duration-200 group-hover:translate-x-1"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-12 cursor-pointer items-center rounded-xl border border-border bg-surface px-5 py-3 text-base font-semibold transition-colors duration-200 hover:border-primary/40 hover:bg-background"
                >
                  Log in
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
