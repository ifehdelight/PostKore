import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalList,
  LegalPageLayout,
  LegalSection,
} from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that govern using PostKore, the approval-first social media workspace for planning, drafting, and scheduling posts.",
};

export default function TermsPage() {
  return (
    <LegalPageLayout
      activeSlug="terms"
      title="Terms of Service"
      summary="The rules for using PostKore, written in plain English. PostKore is an approval-first workspace: nothing you create is published without your approval."
    >
      <LegalSection number={1} title="Acceptance and eligibility">
        <p>
          By creating an account or using PostKore, you agree to these
          terms. Use PostKore only where you are legally able to enter a
          binding agreement, and always follow the terms of any platform
          you connect.
        </p>
      </LegalSection>

      <LegalSection number={2} title="What PostKore does">
        <p>
          PostKore helps you plan, draft, improve, preview, approve, and
          schedule content for supported platforms including X, LinkedIn,
          Facebook Pages, Instagram Professional accounts, and Threads.
          PostKore is a workspace for preparing content. Publishing to a
          connected platform happens only through that platform&apos;s
          official permissions and your approval.
        </p>
      </LegalSection>

      <LegalSection number={3} title="Accounts and security">
        <LegalList
          items={[
            "Keep your login details private and use a strong, unique password.",
            "You are responsible for activity that happens under your account.",
            "Tell us promptly if you believe your account has been accessed without permission.",
            "Workspace preview mode stores drafts and settings in your browser on this device. Keep access to your device secure.",
          ]}
        />
      </LegalSection>

      <LegalSection number={4} title="Your content">
        <p>
          You own your original drafts, edits, and uploaded media. You give
          PostKore a limited license to store, process, and deliver your
          content solely to run the service at your direction, such as
          showing drafts back to you, adapting per-channel versions you
          request, and sending approved content to a platform you have
          connected.
        </p>
      </LegalSection>

      <LegalSection number={5} title="Approval-first publishing">
        <p>
          PostKore never publishes automatically. Each approved version
          needs your review before it can be scheduled or published, and
          you remain responsible for the final approved content, including
          its accuracy and suitability for each platform.
        </p>
      </LegalSection>

      <LegalSection number={6} title="Third-party platforms and sources">
        <LegalList
          items={[
            "When you connect a social account, that platform's terms and rules also apply to what you post there.",
            "Instagram publishing supports eligible Business and Creator accounts. Facebook publishing supports Pages, not personal profiles.",
            "GitHub and GitLab are read-only idea sources. PostKore does not modify your repositories or projects.",
            "Google Drive import copies files you select into PostKore-managed storage so imported media stays available.",
          ]}
        />
      </LegalSection>

      <LegalSection number={7} title="Subscriptions and plans">
        <p>
          PostKore offers a free experience and paid plans (Starter,
          Creator, and Pro) with monthly AI generation allowances. Paid
          billing is planned through Paystack hosted checkout and
          subscriptions. Plan prices, credit allowances, and features are
          shown on the pricing page. Payment, taxes, refunds, and chargebacks
          follow the applicable Paystack processes and laws once billing
          launches. Access tied to a paid plan may pause if payment fails
          after any grace period we offer.
        </p>
      </LegalSection>

      <LegalSection number={8} title="Acceptable use">
        <p>
          Please follow our{" "}
          <Link
            href="/acceptable-use"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Acceptable Use Policy
          </Link>
          . We may suspend or limit accounts that misuse PostKore, break
          these terms, or put other users or connected platforms at risk.
        </p>
      </LegalSection>

      <LegalSection number={9} title="Changes and availability">
        <p>
          PostKore is in preview and features may change, pause, or be
          removed as the product launches. We aim to keep the service
          available, but we do not promise uninterrupted access. If a
          change materially affects these terms, we will update this page
          and the date above.
        </p>
      </LegalSection>

      <LegalSection number={10} title="Liability">
        <p>
          To the extent allowed by law, PostKore is provided as is without
          warranties about outcomes, reach, or performance on third-party
          platforms. Our total liability is limited to the amount you paid
          us in the twelve months before the claim, or the minimum allowed
          by law if that is higher.
        </p>
      </LegalSection>

      <LegalSection number={11} title="Contact">
        <p>
          Questions about these terms can be sent to the contact email
          listed below once it is published before public launch.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
