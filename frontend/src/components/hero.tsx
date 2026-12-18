import Link from "next/link";
import { HeroVisual } from "@/components/hero-visual";
import { MotionEntrance } from "@/components/motion-entrance";

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      {/* Dotted texture, faded at the edges */}
      <div
        aria-hidden="true"
        className="absolute inset-0 [background-image:radial-gradient(rgba(108,77,255,0.16)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -top-32 right-[-10%] size-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div className="relative mx-auto grid w-full max-w-5xl items-center gap-14 px-6 pt-16 pb-20 sm:pt-28 sm:pb-28 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <div>
          <MotionEntrance delay={0.05}>
            <h1
              id="hero-heading"
              className="text-[2.85rem] leading-[1.02] font-bold tracking-tight text-balance sm:text-6xl lg:text-[4.3rem]"
            >
              Social media management, powered by AI.
            </h1>
          </MotionEntrance>
          <MotionEntrance delay={0.18}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Create, plan, and publish content across your connected accounts —
              with AI assistance that helps you find the words and stay in your
              voice.
            </p>
          </MotionEntrance>
          <MotionEntrance delay={0.3}>
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                href="/signup"
                className="group inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground shadow-[0_12px_30px_rgba(108,77,255,0.35)] transition-[box-shadow,transform,opacity] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(108,77,255,0.45)] hover:opacity-95 active:translate-y-0 active:scale-[0.98]"
              >
                Sign up free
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
                className="group inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-border bg-background/70 px-6 py-3.5 text-base font-semibold backdrop-blur transition-[border-color,transform,background-color] duration-200 hover:-translate-y-0.5 hover:border-primary/50 active:translate-y-0"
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
                  <path d="M12 5v14M6 13l6 6 6-6" />
                </svg>
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Log in
              </Link>
            </p>
          </MotionEntrance>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}
