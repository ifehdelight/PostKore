import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";

const trustChips = [
  "Draft in your voice",
  "Approve every post",
  "Original stays intact",
];

export function FinalCta() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="mt-10 mb-8 overflow-x-clip sm:mt-14 sm:mb-12"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <Reveal>
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border-[1.5px] border-[rgba(108,71,255,0.18)] bg-[#F2EFFB] px-5 py-10 text-center shadow-none dark:border-[rgba(196,181,253,0.18)] dark:bg-[#1B1829] sm:px-10 sm:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(45deg,rgba(0,0,0,0.04)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.04)_1px,transparent_1px,transparent_26px)] [mask-image:linear-gradient(to_bottom,black,transparent_85%)] dark:[background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.045)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.045)_1px,transparent_1px,transparent_26px)]"
            />
            <div className="relative z-[1]">
              <div className="mb-5 flex flex-wrap justify-center gap-2">
                {trustChips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center rounded-full border border-black/[0.06] bg-white px-3 py-1 text-[11px] font-medium shadow-none dark:border-white/10 dark:bg-[#2C2938] sm:text-xs"
                  >
                    {chip}
                  </span>
                ))}
              </div>
              <h2
                id="final-cta-heading"
                className="flex flex-wrap items-center justify-center gap-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-tight text-balance sm:text-4xl"
              >
                <span
                  aria-hidden="true"
                  className="block size-8 shrink-0 overflow-hidden rounded-[24%] shadow-sm sm:size-9"
                >
                  <Image
                    src="/brand/app-icons/icon-192.png"
                    alt=""
                    width={36}
                    height={36}
                    className="size-full object-cover"
                  />
                </span>
                Ready to publish on your terms?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-[1.6] text-muted-foreground sm:text-base">
                Bring your ideas, drafts, and schedules into one calm
                workspace. Nothing goes live until you approve it.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/signup"
                  className="group inline-flex h-11 w-full max-w-[260px] cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-sm transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:bg-primary-hover hover:shadow-md active:translate-y-0 active:scale-[0.98] sm:w-auto sm:max-w-none"
                >
                  Sign up
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
                <Link
                  href="/#pricing"
                  className="inline-flex h-11 w-full max-w-[260px] cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-6 text-sm font-medium whitespace-nowrap transition-colors duration-200 hover:border-primary/50 dark:border-white/15 dark:bg-[#2C2938] sm:w-auto sm:max-w-none"
                >
                  See pricing
                </Link>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                No automatic posting, and you stay in control of every edit.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
