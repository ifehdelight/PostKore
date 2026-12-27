import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalList,
  LegalPageLayout,
  LegalSection,
} from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How PostKore handles your account details, drafts, AI Persona memories, connected accounts, and workspace preview storage.",
};

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      activeSlug="privacy"
      title="Privacy Policy"
      summary="What PostKore collects, why it needs it, and the controls you always keep. We never sell personal data."
    >
      <LegalSection number={1} title="Information you provide">
        <LegalList
          items={[
            "Account details when signup is active, such as your email, username, and a securely hashed password.",
            "Content you create, including original text, per-platform versions, titles, and scheduled times.",
            "Brand profile details, Writing Voice notes, and AI Persona memories you save or confirm.",
            "Media you upload or import, stored as PostKore-managed copies.",
          ]}
        />
      </LegalSection>

      <LegalSection number={2} title="Workspace preview storage">
        <p>
          During preview mode, before live sign-in is enabled, PostKore
          stores your drafts, settings, memories, and connections choices
          in your browser&apos;s local storage on this device. That data
          stays on your device, is not sent to PostKore servers, and can
          be removed any time with Clear local preview data in Settings.
        </p>
      </LegalSection>

      <LegalSection number={3} title="Connected platforms and sources">
        <p>
          Social publishing accounts (X, LinkedIn, Facebook Pages,
          Instagram Professional, Threads) are kept separate from
          read-only developer sources (GitHub, GitLab) and Google Drive
          media import. OAuth tokens stay encrypted, scopes are limited to
          the actions you authorize, and read-only sources never publish or
          edit your projects.
        </p>
      </LegalSection>

      <LegalSection number={4} title="How information is used">
        <LegalList
          items={[
            "Operating your workspace: saving drafts, preserving originals, tracking approvals, and placing posts on your calendar.",
            "Personalizing assistance you opt into, including Writing Voice and AI Persona guidance.",
            "Security, abuse prevention, and reliability of the service.",
            "Sending only notices you enable, such as approval reminders and schedule updates.",
          ]}
        />
      </LegalSection>

      <LegalSection number={5} title="AI Persona and learning controls">
        <p>
          Personal Learning improves your private AI Persona inside your
          workspace. Collective Learning is a separate opt-in for
          anonymized product improvements and stays off by default. Both
          start off until you enable them. You can inspect, edit, delete,
          or confirm memories, and reset Persona without deleting posts,
          drafts, or media. See our{" "}
          <Link
            href="/ai-policy"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            AI &amp; Data Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection number={6} title="Sharing and retention">
        <p>
          We share information only with the infrastructure needed to run
          PostKore, with platforms you authorize for publishing, or where
          law requires it. Payment details are handled by our payment
          processor, not stored in full by PostKore. We keep account and
          workspace data while your account is active, and delete or
          anonymize it according to the{" "}
          <Link
            href="/data-deletion"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Data Deletion
          </Link>{" "}
          process when deletion completes. We never sell personal data.
        </p>
      </LegalSection>

      <LegalSection number={7} title="Your rights and controls">
        <LegalList
          items={[
            "Access and export your data from Settings once signed in, or with Export workspace data during preview.",
            "Correct personal information, brand details, and memories in Profile at any time.",
            "Disconnect social accounts and sources, and revoke access on each platform directly.",
            "Delete local preview data or request full server account deletion. See Data Deletion for steps.",
          ]}
        />
      </LegalSection>

      <LegalSection number={8} title="Children">
        <p>
          PostKore is not directed at children and should not be used by
          anyone under the minimum age required by applicable law without
          required consent.
        </p>
      </LegalSection>

      <LegalSection number={9} title="Updates and contact">
        <p>
          We will update this policy as PostKore changes and refresh the
          date above. Privacy questions can be sent to the contact email
          published below once it is added before public launch.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
