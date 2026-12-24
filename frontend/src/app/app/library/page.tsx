import type { Metadata } from "next";
import { LibraryWorkspace } from "@/components/library-workspace";

export const metadata: Metadata = {
  title: "Library",
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const tab = typeof params.tab === "string" ? params.tab : "pending";
  const draftId = typeof params.draft === "string" ? params.draft : null;

  return <LibraryWorkspace initialTab={tab} initialDraftId={draftId} />;
}
