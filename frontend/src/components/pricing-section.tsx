import { Fragment } from "react";
import { Check } from "lucide-react";
import {
  comparisonGroups,
  type ComparisonCell,
} from "@/components/pricing-data";
import {
  ComparisonAccordions,
  PricingTiers,
} from "@/components/pricing-tiers";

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

export function PricingSection() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="scroll-mt-20 border-b border-border bg-background"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="pricing-heading"
            className="text-3xl font-semibold tracking-[-0.04em] text-balance sm:text-4xl"
          >
            Simple plans, you stay in control.
          </h2>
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

        <div className="mt-10">
          <h3
            id="compare-plans-heading"
            className="text-center text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Compare plans
          </h3>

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
        </div>
      </div>
    </section>
  );
}
