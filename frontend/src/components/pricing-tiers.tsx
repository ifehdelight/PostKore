"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  tiers,
  type BillingCycle,
  type ComparisonCell,
  type ComparisonGroup,
} from "@/components/pricing-data";

const diamondTextureClass =
  "[background-image:repeating-linear-gradient(45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px)] dark:[background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px)]";

export function PricingTiers() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");

  return (
    <div>
      <div className="mt-8 flex justify-center">
        <div
          role="group"
          aria-label="Billing period"
          className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-surface p-1 shadow-sm dark:border-white/10"
        >
          <button
            type="button"
            aria-pressed={billing === "monthly"}
            onClick={() => setBilling("monthly")}
            className={`h-9 cursor-pointer rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${
              billing === "monthly"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            aria-pressed={billing === "yearly"}
            onClick={() => setBilling("yearly")}
            className={`inline-flex h-9 cursor-pointer items-center rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${
              billing === "yearly"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Yearly
            <span className="ml-1.5 rounded-full bg-[#DCFCE7] px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#166534] dark:bg-[#123524] dark:text-[#86EFAC]">
              Save [X]%
            </span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3 lg:items-stretch">
        {tiers.map((tier) => {
          const price = billing === "monthly" ? tier.monthlyPrice : tier.yearlyPrice;
          return (
            <article
              key={tier.id}
              className={`relative flex flex-col overflow-hidden rounded-3xl p-6 shadow-none ${
                tier.id === "creator"
                  ? "border-[1.5px] border-primary/50"
                  : "border border-black/5 dark:border-white/10"
              } ${tier.tintClass}`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-44 ${diamondTextureClass}`}
              />
              <div className="relative z-[1] flex h-full flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex rounded-full bg-surface/70 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground">
                    {tier.number}
                  </span>
                  {tier.badge && (
                    <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-primary-foreground">
                      {tier.badge}
                    </span>
                  )}
                </div>
                <h2 className="mt-4 text-xl font-semibold tracking-tight">{tier.name}</h2>
                <p className="mt-1.5 min-h-10 text-sm leading-relaxed text-muted-foreground">
                  {tier.tagline}
                </p>

                <div
                  className={`mt-5 rounded-2xl border bg-surface p-4 ${tier.priceBoxClass}`}
                >
                  <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                    <motion.span
                      key={billing}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="text-4xl font-bold tracking-tight tabular-nums"
                    >
                      {`$${price}`}
                    </motion.span>
                    <span className="text-sm text-muted-foreground">
                      {billing === "monthly" ? "/ month" : "/ year"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {billing === "monthly" ? "Billed monthly" : "Billed yearly"} ·{" "}
                    {tier.creditsLabel}
                  </p>
                  {tier.id === "creator" && billing === "yearly" && (
                    <p className="mt-0.5 text-xs font-semibold text-primary">
                      Save [X]% vs monthly
                    </p>
                  )}
                </div>

                <ul className="mt-6 space-y-3">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex gap-2.5 text-sm leading-relaxed">
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-primary"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-7">
                  <Link
                    href={`/signup?plan=${tier.id}`}
                    className={`inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,opacity] duration-200 ${tier.ctaClass}`}
                  >
                    {tier.ctaLabel}
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-5 text-center text-xs text-muted-foreground">
        AI credit allowances are provisional and may change after cost
        validation.
      </p>
    </div>
  );
}

function renderCell(cell: ComparisonCell) {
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
  return (
    <span className="block px-0.5 text-center text-[11px] leading-tight font-medium">
      {cell.label}
    </span>
  );
}

export function ComparisonAccordions({ groups }: { groups: ComparisonGroup[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mt-6 space-y-3 md:hidden">
      {groups.map((group, groupIndex) => {
        const isOpen = openIndex === groupIndex;
        const buttonId = `pricing-compare-button-${groupIndex}`;
        const panelId = `pricing-compare-panel-${groupIndex}`;
        return (
          <div
            key={group.title}
            className="overflow-hidden rounded-2xl border border-black/5 bg-surface shadow-none dark:border-white/10"
          >
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : groupIndex)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left text-[15px] font-semibold"
              >
                {group.title}
                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 shrink-0 text-muted-foreground transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4">
                    <div className="grid grid-cols-[1fr_56px_56px_56px] items-center gap-1 pb-2 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                      <span>Feature</span>
                      <span className="text-center">Starter</span>
                      <span className="text-center">Creator</span>
                      <span className="text-center">Pro</span>
                    </div>
                    {group.rows.map((row) => (
                      <div
                        key={row.label}
                        className="grid grid-cols-[1fr_56px_56px_56px] items-center gap-1 border-t border-border py-2.5"
                      >
                        <span className="pr-2 text-xs leading-snug font-medium">
                          {row.label}
                        </span>
                        {row.values.map((cell, cellIndex) => (
                          <span key={cellIndex}>{renderCell(cell)}</span>
                        ))}
                    </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
