import type { Metadata } from "next";
import { Lightbulb, PenLine, Sparkles } from "lucide-react";
import {
  AppBulletList,
  appCardClassName,
  AppPageShell,
} from "@/components/app-placeholder";

export const metadata: Metadata = {
  title: "Create",
};

const modes = [
  {
    title: "Create for me",
    body: "Give PostKore an idea and generate platform ready content from it.",
    Icon: Sparkles,
  },
  {
    title: "Help me write",
    body: "Improve a draft you wrote while preserving its original meaning and intent by default.",
    Icon: PenLine,
  },
  {
    title: "Work with my ideas",
    body: "Bring rough or scattered thoughts and turn them into coherent content.",
    Icon: Lightbulb,
  },
] as const;

export default function CreatePage() {
  return (
    <AppPageShell
      title="Create"
      intro="Choose your platform first, then choose how you want to write. You can edit, preview, approve, save as a draft, schedule or publish where the connected platform supports it."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modes.map((mode) => (
          <section key={mode.title} data-app-card className={appCardClassName}>
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-2xl bg-surface-muted text-primary"
            >
              <mode.Icon className="size-5" />
            </span>
            <h2 className="mt-3.5 text-base font-semibold">{mode.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {mode.body}
            </p>
            <p className="mt-4 text-xs font-semibold text-muted-foreground">
              Workspace in build
            </p>
          </section>
        ))}
      </div>
      <AppBulletList
        items={[
          "Your original writing is never overwritten silently. Changes are shown for your review first.",
          "Manual editing does not use AI allowance. Rewrites and new generations do.",
          "Each platform version is approved separately before it can be scheduled or published.",
        ]}
      />
    </AppPageShell>
  );
}
