import Link from "next/link";
import { HeroVisual } from "@/components/hero-visual";
import { MotionEntrance } from "@/components/motion-entrance";

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="overflow-hidden">
      <div className="mx-auto grid w-full max-w-5xl items-center gap-14 px-6 pt-16 pb-20 sm:pt-24 lg:grid-cols-2">
        <MotionEntrance>
          <h1
            id="hero-heading"
            className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]"
          >
            Social media management, powered by AI.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Create, plan, and publish content across your connected accounts —
            with AI assistance that helps you find the words and stay in your
            voice.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              className="rounded-full bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              Sign up
            </Link>
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Log in
              </Link>
            </p>
          </div>
        </MotionEntrance>
        <HeroVisual />
      </div>
    </section>
  );
}
