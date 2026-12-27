import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalList,
  LegalPageLayout,
  LegalSection,
} from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "AI & Data Policy",
  description:
    "How PostKore AI workflows work, how your original text is preserved, and how Personal and Collective Learning stay separate.",
};

export default function AiPolicyPage() {
  return (
    <LegalPageLayout
      activeSlug="ai-policy"
      title="AI & Data Policy"
      summary="AI in PostKore helps you draft and improve. Your original text stays yours, manual edits never burn AI allowance, and nothing publishes without your approval."
    >
      <LegalSection number={1} title="The three workflows">
        <LegalList
          items={[
            "Create for me: generate a draft from your idea, topic, audience or goal, and an optional tone instruction.",
            "Help me write: improve a draft you wrote while preserving its meaning and intent by default.",
            "Work with my ideas: organize rough or scattered thoughts into usable content.",
          ]}
        />
      </LegalSection>

      <LegalSection number={2} title="Your original text stays intact">
        <LegalList
          items={[
            "Original text is saved separately and never overwritten silently.",
            "Platform versions are adaptations you review and edit independently.",
            "Manual editing and formatting never trigger AI generation and never consume AI allowance.",
            "AI rewrites, alternatives, and new generations consume allowance under your plan.",
          ]}
        />
      </LegalSection>

      <LegalSection number={3} title="Approval comes first">
        <p>
          AI output is always returned for your review. Nothing is
          scheduled or published automatically. Approval applies to the
          exact version you approved. If you edit an approved version, its
          approval clears and it needs your approval again before
          scheduling.
        </p>
      </LegalSection>

      <LegalSection number={4} title="Honest AI behavior">
        <LegalList
          items={[
            "PostKore will not invent personal experiences, project progress, achievements, statistics, or facts about you.",
            "Help me write will not turn a small correction into a different message unless you ask for that change.",
            "Work with my ideas will not pretend missing details were supplied by you.",
            "Failed generations caused by PostKore or a provider error should not unfairly consume your allowance.",
          ]}
        />
      </LegalSection>

      <LegalSection number={5} title="Personal Learning versus Collective Learning">
        <p>
          Personal Learning improves only your private AI Persona inside
          your workspace. Collective Learning is a separate opt-in for
          anonymized product improvements and stays off by default.
          Permission for one never grants the other. Controls live in{" "}
          <Link
            href="/app/settings#privacy"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Settings under Privacy and learning consent
          </Link>{" "}
          and the Personal Learning switch in Profile under AI Persona.
        </p>
      </LegalSection>

      <LegalSection number={6} title="Your AI Persona controls">
        <LegalList
          items={[
            "View, add, edit, and delete memories across Identity and Background, Writing Style, Content Interests, Preferences and Restrictions, Audience and Goals, and Learned Behaviour.",
            "See each memory's source, confidence, and last updated date where available.",
            "Review uncertain suggestions before they become memories.",
            "Reset Persona at any time. Resetting clears memories, voice notes, and suggestions without deleting posts, drafts, brand profile, or media.",
          ]}
        />
      </LegalSection>

      <LegalSection number={7} title="What AI does not do here">
        <LegalList
          items={[
            "AI video generation is not included. You may upload your own video media.",
            "Training a foundation model from scratch is not part of the MVP.",
            "AI generation never triggers publishing to any platform.",
          ]}
        />
      </LegalSection>
    </LegalPageLayout>
  );
}
