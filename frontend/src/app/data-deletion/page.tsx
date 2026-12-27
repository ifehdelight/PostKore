import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalList,
  LegalPageLayout,
  LegalSection,
} from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "Data & Account Deletion",
  description:
    "Step-by-step help to export your workspace, clear local preview data, disconnect accounts, reset Persona, and delete your account.",
};

export default function DataDeletionPage() {
  return (
    <LegalPageLayout
      activeSlug="data-deletion"
      title="Data & Account Deletion"
      summary="Clear steps to remove preview data, export what you keep, disconnect accounts, and delete your account when live sign-in is active."
    >
      <LegalSection number={1} title="Export before you delete">
        <p>
          Open{" "}
          <Link
            href="/app/settings"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Settings
          </Link>{" "}
          and choose Export workspace data to download a JSON file with
          your drafts, Persona memories, brand profile, and preferences.
          Keep that file somewhere private before deleting anything.
        </p>
      </LegalSection>

      <LegalSection number={2} title="Clear local preview data">
        <LegalList
          items={[
            "During preview mode, drafts and settings live in this browser's local storage.",
            "In Settings, choose Clear local preview data and confirm.",
            "This removes preview drafts, memories, voice notes, and notifications from this device. Your brand profile and preferences stay.",
            "You can also clear site data for this domain in your browser settings.",
          ]}
        />
      </LegalSection>

      <LegalSection number={3} title="Reset AI Persona">
        <p>
          In{" "}
          <Link
            href="/app/profile#persona"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Profile under AI Persona
          </Link>
          , choose Reset Persona and confirm. This clears memories, voice
          notes, and suggestions only. Your posts, drafts, brand profile,
          and media stay safe.
        </p>
      </LegalSection>

      <LegalSection number={4} title="Disconnect accounts and sources">
        <LegalList
          items={[
            "In Profile, open Connection details for a social account or source and choose Disconnect when connected.",
            "Also revoke PostKore access directly on each platform or source, such as X, LinkedIn, Meta, GitHub, GitLab, or Google.",
            "Disconnecting stops future actions through PostKore. Posts already published on external platforms must be deleted on those platforms directly.",
            "Media you imported from Google Drive is a PostKore-managed copy. Deleting the Drive connection does not automatically delete imported media.",
          ]}
        />
      </LegalSection>

      <LegalSection number={5} title="Delete your server account">
        <p>
          Once live authentication is active, full server account deletion
          becomes available to signed in users and removes your account
          and workspace data from PostKore servers, subject to legal
          retention duties. During preview, use Clear local preview data
          above. The server deletion request path and contact email will
          be published here before public launch.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
