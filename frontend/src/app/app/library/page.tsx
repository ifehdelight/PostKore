import type { Metadata } from "next";
import {
  AppBulletList,
  AppEmptyState,
  AppPageShell,
} from "@/components/app-placeholder";

export const metadata: Metadata = {
  title: "Library",
};

export default function LibraryPage() {
  return (
    <AppPageShell
      title="Library"
      intro="One shared home for saved drafts, generated content, reusable content, media assets and collections."
    >
      <AppEmptyState
        heading="Nothing saved yet"
        body="Drafts you save from Create and media you upload will appear here. Deleting a post will never delete its media automatically."
        actionLabel="New draft"
        actionHref="/app/create"
      />
      <AppBulletList
        items={[
          "Upload from your device or import from Google Drive.",
          "Search, filter, sort, preview, rename and organise assets into collections.",
          "Reuse media across posts and platforms. Assets stay private by default.",
        ]}
      />
    </AppPageShell>
  );
}
