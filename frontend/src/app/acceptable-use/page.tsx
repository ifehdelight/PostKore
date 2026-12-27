import type { Metadata } from "next";
import {
  LegalList,
  LegalPageLayout,
  LegalSection,
} from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "Acceptable Use Policy",
  description:
    "Rules for lawful, respectful use of PostKore and the platforms you connect to it.",
};

export default function AcceptableUsePage() {
  return (
    <LegalPageLayout
      activeSlug="acceptable-use"
      title="Acceptable Use Policy"
      summary="Use PostKore lawfully and respectfully, across your drafts and every connected channel."
    >
      <LegalSection number={1} title="Lawful and respectful use">
        <p>
          Use PostKore and any connected accounts only for lawful purposes
          and in line with each platform&apos;s own terms. You are
          responsible for the final approved content you schedule or
          publish.
        </p>
      </LegalSection>

      <LegalSection number={2} title="Prohibited uses">
        <LegalList
          items={[
            "Spam, deceptive engagement, or bulk unsolicited messaging.",
            "Harassment, hate content, threats, or content that targets people for protected characteristics.",
            "Impersonation, fraud, or misleading claims about people, products, or results.",
            "Illegal activity, including content you do not have the right to publish.",
            "Violating any connected platform's terms, policies, or API rules.",
            "Scraping, abusive automation, or attempts to overload the service.",
            "Unauthorized access, or trying to bypass approval, sign-in, or security controls.",
            "Uploading malware or content designed to harm PostKore or other users.",
          ]}
        />
      </LegalSection>

      <LegalSection number={3} title="Reporting and enforcement">
        <p>
          If you see misuse, report it to the contact email published
          below once it is added before public launch. We may review
          content and connections where needed, and we may warn, limit,
          suspend, or close accounts that break this policy or our Terms,
          and disconnect integrations that put platforms at risk. Repeat or
          severe violations may lead to immediate suspension.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
