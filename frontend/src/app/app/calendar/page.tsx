import type { Metadata } from "next";
import { CalendarWorkspace } from "@/components/calendar-workspace";

export const metadata: Metadata = {
  title: "Calendar",
};

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const date = typeof params.date === "string" ? params.date : null;

  return <CalendarWorkspace initialDate={date} />;
}
