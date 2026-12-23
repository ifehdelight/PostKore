import type { Metadata } from "next";
import {
  AppBulletList,
  AppEmptyState,
  AppPageShell,
} from "@/components/app-placeholder";

export const metadata: Metadata = {
  title: "Calendar",
};

export default function CalendarPage() {
  return (
    <AppPageShell
      title="Calendar"
      intro="Plan, schedule and review content across your connected platforms. Nothing appears here as scheduled until you approve it."
    >
      <AppEmptyState
        heading="Nothing scheduled yet"
        body="Approved posts you schedule will appear here. Month, Week and Agenda views with platform and status filters arrive with the Calendar build."
        actionLabel="New draft"
        actionHref="/app/create"
      />
      <AppBulletList
        items={[
          "Month, Week and Agenda views for planned content.",
          "Filter by platform and by content status.",
          "Open any item to review, edit or reschedule it.",
        ]}
      />
    </AppPageShell>
  );
}
