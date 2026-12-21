import type { Metadata } from "next";
import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  comparisonGroups,
  type ComparisonCell,
} from "@/components/pricing-data";
import {
  ComparisonAccordions,
  PricingTiers,
} from "@/components/pricing-tiers";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple plans, you stay in control. Start with what you need, approve every post before it goes live, and change plans anytime.",
};

const trustChips = [
  "Nothing publishes without approval",
  "Reset AI Persona anytime",
  "Original drafts stay available",
];

function renderTableCell(cell: ComparisonCell) {
  if (cell.kind === "check") {
    return (
      <span className="flex justify-center">
        <span className="sr-only">Included</span>
        <Check aria-hidden="true" className="size-4 shrink-0 text-primary" />
      </span>
    );
  }
  if (cell.kind === "dash") {
    return (
      <span className="flex justify-center">
        <span aria-hidden="true" className="text-muted-foreground">-</span>
        <span className="sr-only">Not included</span>
      </span>
    );
  }
  return <span className="text-sm font-medium">{cell.label}</span>;
}

export default function PricingPage() {
  return (
    <main className="flex-1 overflow-x-clip">
      <div className="mx-auto w-full max-w-7xl px-4 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
            Simple plans, you stay in control.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Start with what you need, approve every post before it goes live,
            and change plans anytime.
          </p>
        </div>

        <PricingTiers />

        <div className="mt-8 rounded-3xl border border-black/[0.06] bg-surface p-6 shadow-none dark:border-white/10 sm:p-8">
          <div className="flex flex-wrap justify-center gap-2.5">
            {trustChips.map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-3.5 py-2 text-sm font-medium whitespace-nowrap"
              >
                <Check
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-primary"
                />
                {chip}
              </span>
            ))}
          </div>
          <p className="mx-auto mt-5 max-w-3xl text-center text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Available actions depend on each platform&apos;s current API,
            permissions, and account eligibility. Instagram Professional
            supports Business and Creator accounts. Facebook publishing
            supports Pages, not personal profiles. GitHub, GitLab, and Google
            Drive are connected workspace sources.
          </p>
        </div>

        <section aria-labelledby="compare-plans-heading" className="mt-10">
          <h2
            id="compare-plans-heading"
            className="text-center text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Compare plans
          </h2>

          <div className="mt-6 hidden overflow-hidden rounded-3xl border border-black/5 bg-surface shadow-none dark:border-white/10 md:block">
            <table className="w-full border-collapse text-sm">
              <colgroup>
                <col className="w-[40%]" />
                <col className="w-[20%]" />
                <col className="w-[20%]" />
                <col className="w-[20%]" />
              </colgroup>
              <thead>
                <tr className="bg-surface-muted/70">
                  <th scope="col" className="px-5 py-3.5 text-left font-semibold">
                    Feature
                  </th>
                  <th scope="col" className="px-3 py-3.5 text-center font-semibold">
                    Starter
                  </th>
                  <th scope="col" className="px-3 py-3.5 text-center font-semibold">
                    Creator
                  </th>
                  <th scope="col" className="px-3 py-3.5 text-center font-semibold">
                    Pro
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonGroups.map((group) => (
                  <Fragment key={group.title}>
                    <tr className="border-t border-border bg-surface-muted/40">
                      <th
                        scope="colgroup"
                        colSpan={4}
                        className="px-5 py-2.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                      >
                        {group.title}
                      </th>
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row.label} className="border-t border-border">
                        <th
                          scope="row"
                          className="px-5 py-3 text-left font-medium"
                        >
                          {row.label}
                        </th>
                        {row.values.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-3 text-center">
                            {renderTableCell(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <ComparisonAccordions groups={comparisonGroups} />
        </section>

        <section
          aria-labelledby="pricing-cta-heading"
          className="relative mt-12 overflow-hidden rounded-3xl border border-black/5 bg-surface-accent px-5 py-12 text-center shadow-none dark:border-white/10 sm:mt-16 sm:px-8 sm:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px)] dark:[background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px)]"
          />
          <div className="relative z-[1]">
            <h2
              id="pricing-cta-heading"
              className="flex flex-wrap items-center justify-center gap-2.5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
            >
              <span
                aria-hidden="true"
                className="block size-9 shrink-0 overflow-hidden rounded-[24%] shadow-sm"
              >
                <Image
                  src="/brand/app-icons/icon-192.png"
                  alt=""
                  width={36}
                  height={36}
                  className="size-full object-cover"
                />
              </span>
              Ready to plan in one place?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Start free or choose your plan, and approve every word before it
              goes out.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/signup"
                className="group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-sm transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:bg-primary-hover hover:shadow-md active:translate-y-0 active:scale-[0.98]"
              >
                Sign up
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/#how-it-works"
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-surface px-6 text-sm font-semibold whitespace-nowrap transition-colors duration-200 hover:border-primary/50 dark:border-white/15"
              >
                See how it works
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
