export type BillingCycle = "monthly" | "yearly";

export type TierId = "starter" | "creator" | "pro";

export interface Tier {
  id: TierId;
  number: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  creditsLabel: string;
  features: string[];
  ctaLabel: string;
  tintClass: string;
  priceBoxClass: string;
  ctaClass: string;
  badge?: string;
}

export const tiers: Tier[] = [
  {
    id: "starter",
    number: "01",
    name: "Starter",
    tagline: "For trying the workflow and staying in control of every draft.",
    monthlyPrice: 9,
    yearlyPrice: 108,
    creditsLabel: "100 AI credits/month",
    features: [
      "Writing workspace where your original stays intact",
      "Basic AI Persona you can inspect and reset",
      "Core post review and manual approval flow",
      "Starter Calendar view",
      "[X] connected social platforms",
      "100 AI generation credits per month",
    ],
    ctaLabel: "Start with Starter",
    tintClass: "bg-[#FDFCFA] dark:bg-[#20242E]",
    priceBoxClass: "border-black/5 dark:border-white/10",
    ctaClass:
      "border border-border bg-surface text-foreground hover:border-primary/50 hover:bg-surface-accent",
  },
  {
    id: "creator",
    number: "02",
    name: "Creator",
    tagline: "For consistent creators planning and publishing across platforms.",
    monthlyPrice: 19,
    yearlyPrice: 228,
    creditsLabel: "400 AI credits/month",
    features: [
      "Everything in Starter",
      "Full AI Persona: inspect, edit, and reset memory",
      "Month, week, and agenda Calendar views with filters",
      "Library and media collections ready to reuse",
      "All 5 social publishing destinations (X, Instagram Professional, LinkedIn, Facebook Pages, Threads)",
      "Workflow connectors (GitHub, GitLab, Google Drive)",
      "Performance tracking over time",
    ],
    ctaLabel: "Start with Creator",
    tintClass: "bg-[#F2EFFB] dark:bg-[#272038]",
    priceBoxClass: "border-primary/20",
    ctaClass:
      "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover",
    badge: "Most popular",
  },
  {
    id: "pro",
    number: "03",
    name: "Pro",
    tagline: "For heavier publishing schedules, deeper history, and flexible scale.",
    monthlyPrice: 29,
    yearlyPrice: 348,
    creditsLabel: "1,000 AI credits/month",
    features: [
      "Everything in Creator",
      "Higher monthly generation and storage limits",
      "[X] workspaces or brand personas",
      "Expanded performance history and content patterns",
      "Shared review and approval workflows",
      "Priority support",
    ],
    ctaLabel: "Start with Pro",
    tintClass: "bg-[#EDF7F0] dark:bg-[#1C2E26]",
    priceBoxClass: "border-black/5 dark:border-white/10",
    ctaClass:
      "bg-[#211D26] text-white hover:opacity-90 dark:bg-white dark:text-[#211D26]",
  },
];

export type ComparisonCell =
  | { kind: "check" }
  | { kind: "dash" }
  | { kind: "text"; label: string };

export interface ComparisonGroup {
  title: string;
  rows: { label: string; values: [ComparisonCell, ComparisonCell, ComparisonCell] }[];
}

const check: ComparisonCell = { kind: "check" };
const dash: ComparisonCell = { kind: "dash" };
const text = (label: string): ComparisonCell => ({ kind: "text", label });

export const comparisonGroups: ComparisonGroup[] = [
  {
    title: "Writing & AI Persona",
    rows: [
      { label: "AI writing assistance", values: [check, check, check] },
      { label: "AI Persona", values: [text("Basic"), text("Advanced"), text("Advanced")] },
      { label: "Personal learning", values: [text("Basic"), check, check] },
      {
        label: "Advanced AI capabilities",
        values: [dash, text("Selected capabilities"), text("Full access")],
      },
    ],
  },
  {
    title: "Calendar & Library",
    rows: [
      { label: "Content calendar", values: [check, check, check] },
      { label: "Manual content creation", values: [check, check, check] },
      { label: "Draft management", values: [check, check, check] },
      { label: "Media Library", values: [check, check, check] },
    ],
  },
  {
    title: "Platforms & Connectors",
    rows: [
      { label: "Social account management", values: [check, check, check] },
      { label: "Scheduling and publishing", values: [check, check, check] },
      { label: "Multiplatform campaigns", values: [dash, check, check] },
    ],
  },
  {
    title: "Performance & Control",
    rows: [
      {
        label: "AI generation credits",
        values: [text("100/mo"), text("400/mo"), text("1,000/mo")],
      },
      {
        label: "AI recommendations",
        values: [text("Basic"), text("Enhanced"), text("Advanced")],
      },
      {
        label: "Performance insights",
        values: [text("Basic"), text("Detailed"), text("Advanced")],
      },
    ],
  },
];
