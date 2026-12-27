import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalList,
  LegalPageLayout,
  LegalSection,
} from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "Security",
  description:
    "How PostKore protects accounts, drafts, and connected platforms, written in plain English.",
};

export default function SecurityPage() {
  return (
    <LegalPageLayout
      activeSlug="security"
      title="Security"
      summary="How PostKore keeps your account, drafts, and connections protected, in plain English."
    >
      <LegalSection number={1} title="Accounts and sign-in">
        <LegalList
          items={[
            "Passwords are stored only as strong hashes, never in plain text.",
            "Signed-in sessions use HttpOnly cookies with production Secure flags.",
            "Sign-in and recovery flows are rate limited, and errors stay generic so accounts cannot be enumerated.",
            "Google sign-in uses PKCE with state and nonce checks, and only verified email is trusted.",
          ]}
        />
      </LegalSection>

      <LegalSection number={2} title="Your workspace data">
        <LegalList
          items={[
            "Drafts you save stay private to your workspace and are only reachable after sign-in when live auth is enabled.",
            "During preview mode, workspace data lives in local storage on your own device. Anyone with access to that browser profile can see it, so keep your device secure.",
            "External platform tokens are encrypted before storage, with keys held separately from the database.",
          ]}
        />
      </LegalSection>

      <LegalSection number={3} title="Connected platforms">
        <LegalList
          items={[
            "PostKore requests only the permissions each feature needs.",
            "GitHub and GitLab stay read-only sources. Nothing writes back to your repositories.",
            "Approval is enforced before scheduling, and scheduling in PostKore never publishes automatically.",
          ]}
        />
      </LegalSection>

      <LegalSection number={4} title="What you can do">
        <LegalList
          items={[
            "Use a strong, unique password and keep your login details private.",
            "Review connections in Profile and disconnect anything you no longer use.",
            "Use Settings to export or clear your data. See Data Deletion for steps.",
          ]}
        />
        <p>
          Security questions can be sent to the contact email published
          below once it is added before public launch. See also our{" "}
          <Link
            href="/privacy"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
