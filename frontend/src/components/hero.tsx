import Link from "next/link";
import { HeroDemo } from "@/components/hero-demo";
import { MotionEntrance } from "@/components/motion-entrance";

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-56 right-[-8rem] size-[38rem] rounded-full bg-[radial-gradient(circle,rgba(108,77,255,0.18),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 left-[-10rem] size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(108,77,255,0.10),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(108,77,255,0.10)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[42%] left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(108,77,255,0.14),transparent_68%)]"
      />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center px-5 pt-14 pb-16 text-center sm:px-8 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
        <div className="mx-auto w-full max-w-3xl">
          <MotionEntrance delay={0.05}>
            <h1
              id="hero-heading"
              className="mx-auto max-w-[24ch] text-4xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance hyphens-none sm:text-5xl lg:text-6xl"
            >
              <span className="block">Write once.</span>
              <span className="block">
                Sound like <em>you</em>, everywhere.
              </span>
            </h1>
          </MotionEntrance>
          <MotionEntrance delay={0.18}>
            <p className="mx-auto mt-6 max-w-[38rem] text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              PostKore uses AI to help you plan, create, schedule, and publish
              across your connected accounts, drafted in your voice,
              previewed for each platform, and published only after you
              approve.
            </p>
          </MotionEntrance>
          <MotionEntrance delay={0.3}>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/signup"
                className="group inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-[0_10px_24px_rgba(108,77,255,0.24)] transition-[box-shadow,transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-[0_14px_30px_rgba(108,77,255,0.3)] active:translate-y-0 active:scale-[0.98]"
              >
                Sign up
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
                href="#how-it-works"
                className="group inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-base font-semibold transition-[border-color,transform,background-color] duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-surface-accent active:translate-y-0"
              >
                See how it works
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4.5 transition-transform duration-200 group-hover:translate-y-0.5"
                >
                  <path d="M12 5v14M6 13l6 6-6 6" />
                </svg>
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Already using PostKore?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Log in
              </Link>
            </p>
          </MotionEntrance>
        </div>
        <div className="mt-14 w-full min-w-0 max-w-3xl sm:mt-16">
          <HeroDemo />
        </div>
      </div>
      <div className="relative border-y border-border/80 bg-surface/75">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-semibold text-foreground">
            Nothing is published without your approval.
          </p>
          <p className="text-muted-foreground">
            From first idea to final review, you stay in control.
          </p>
        </div>
      </div>
    </section>
  );
}
