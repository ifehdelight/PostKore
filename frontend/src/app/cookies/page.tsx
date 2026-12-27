import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalList,
  LegalPageLayout,
  LegalSection,
} from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "The essential cookies, preferences, and preview local storage PostKore uses, and how to manage them.",
};

export default function CookiesPage() {
  return (
    <LegalPageLayout
      activeSlug="cookies"
      title="Cookie Policy"
      summary="PostKore uses only what it needs to keep you signed in and remember your workspace. No advertising trackers."
    >
      <LegalSection number={1} title="Essential cookies">
        <p>
          When you sign in, PostKore sets a secure session cookie so the
          app knows who is using the workspace. Security cookies also help
          protect sign-in flows and prevent abuse. The workspace cannot
          stay signed in without them.
        </p>
      </LegalSection>

      <LegalSection number={2} title="Preferences and preview storage">
        <LegalList
          items={[
            "Theme and small interface preferences may be remembered on your device.",
            "During workspace preview, drafts, settings, memories, and connection choices are kept in browser local storage on this device only.",
            "Local preview data is your private working copy. It is removed when you clear it in Settings.",
          ]}
        />
      </LegalSection>

      <LegalSection number={3} title="What we do not use">
        <p>
          PostKore does not use third-party advertising trackers. If
          analytics or any non-essential storage is ever added, it will be
          disclosed here and used only with consent where the law requires
          it.
        </p>
      </LegalSection>

      <LegalSection number={4} title="Managing cookies and local data">
        <LegalList
          items={[
            "Browser settings can block or delete cookies. Blocking the session cookie will sign you out and may block signed-in pages.",
            "Use Clear local preview data in Settings to remove preview drafts and settings from this browser.",
            "You can also clear site data for postkore.vercel.app in your browser settings at any time.",
          ]}
        />
        <p>
          See{" "}
          <Link
            href="/app/settings"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Settings
          </Link>{" "}
          and{" "}
          <Link
            href="/data-deletion"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Data Deletion
          </Link>{" "}
          for step-by-step help.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
