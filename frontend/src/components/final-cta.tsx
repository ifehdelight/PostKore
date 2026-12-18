import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="pb-20 sm:pb-24">
      <div className="mx-auto w-full max-w-5xl px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-16 text-center text-primary-foreground shadow-xl sm:px-12">
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-32 -left-20 size-80 rounded-full bg-white/10"
            />
            <div className="relative">
              <span
                aria-hidden="true"
                className="mx-auto block size-16 overflow-hidden rounded-[24%] shadow-lg"
              >
                <Image
                  src="/brand/app-icons/icon-192.png"
                  alt=""
                  width={64}
                  height={64}
                  className="size-full object-cover"
                />
              </span>
              <h2
                id="final-cta-heading"
                className="mt-7 text-3xl font-bold tracking-tight text-balance sm:text-4xl"
              >
                Ready to post with confidence?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-primary-foreground/85">
                Start creating with AI assistance — and keep the final say
                over every word you publish.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/signup"
                  className="group inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-white px-7 py-3.5 text-base font-semibold text-primary shadow-lg transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 active:scale-[0.98]"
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
                  href="/login"
                  className="inline-flex cursor-pointer items-center rounded-2xl border border-white/40 px-6 py-3.5 text-base font-semibold transition-colors duration-200 hover:bg-white/10"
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
