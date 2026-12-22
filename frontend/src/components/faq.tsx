"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/reveal";

const faqs = [
  {
    question: "What is PostKore?",
    answer:
      "PostKore brings social content planning, creation, drafts, publishing, and learning into one workflow, with AI assistance when you want it.",
  },
  {
    question: "Which social platforms is PostKore designed for?",
    answer:
      "The planned social publishing destinations are X, Instagram Professional accounts, LinkedIn, Facebook Pages, and Threads. What is available depends on each platform's current API, permissions, and account eligibility.",
  },
  {
    question: "Does PostKore publish anything without my approval?",
    answer:
      "No. Nothing is published without your approval. You review, edit, or reject generated content first, then approve it to schedule or publish.",
  },
  {
    question: "Can I review and edit AI-generated content before publishing?",
    answer:
      "Yes, that is the workflow. Generate or improve a draft, edit it in your own words, and preview it for the platform before approving. Your original writing is never silently overwritten by an improved version.",
  },
  {
    question: "How does the AI Persona personalise my content?",
    answer:
      "Your AI Persona progressively learns your writing style, interests, audience, and preferences. You stay in control: inspect what it remembers, correct or delete memories, control automatic learning, or reset your Persona entirely.",
  },
  {
    question: "Do I need to connect a social account to get started?",
    answer:
      "No. Connecting accounts is optional and can be skipped while you explore. Specific publishing features will need a connected account with the right platform permissions.",
  },
  {
    question: "Can I use my own writing instead of AI-generated text?",
    answer:
      "Yes. You can create and edit content yourself. When you ask for help improving a draft, PostKore keeps your original available so you can review the suggestion and choose what to keep.",
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-black/[0.06] bg-[#F5F4F8] p-4 shadow-none dark:border-white/10 dark:bg-[#24212D] sm:p-6 lg:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-56 [background-image:repeating-linear-gradient(45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px)] [mask-image:linear-gradient(to_bottom,black,transparent)] dark:[background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px)]"
            />
            <div className="relative z-[1] mb-5 text-center sm:mb-6">
              <h2
                id="faq-heading"
                className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
              >
                A few good questions.
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Clear answers about the workflow, your content, and the
                decisions that stay yours.
              </p>
            </div>
            <div className="relative z-[1] flex flex-col gap-2.5">
              {faqs.map((faq, index) => {
                const isOpen = openIndex === index;
                const buttonId = `faq-button-${index}`;
                const panelId = `faq-panel-${index}`;
                return (
                  <div
                    key={faq.question}
                    data-open={isOpen}
                    className={`faq-item rounded-2xl border-[1.5px] shadow-none transition-colors duration-200 ${
                      isOpen
                        ? "border-[#C8B6F6] bg-[#F7F4FE] dark:border-primary/40 dark:bg-[#272038]"
                        : "border-[rgba(15,10,40,0.08)] bg-white dark:border-white/10 dark:bg-[#2C2938]"
                    }`}
                  >
                    <h3>
                      <button
                        type="button"
                        id={buttonId}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenIndex(isOpen ? null : index)}
                        className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-4 text-left sm:px-5 sm:py-4.5"
                      >
                        <span className="mt-0.5 inline-flex shrink-0 items-center rounded-full bg-surface-muted px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1 text-[15px] leading-[1.35] font-semibold sm:text-base">
                          {faq.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`grid size-8 shrink-0 place-items-center rounded-full border transition-colors duration-200 ${
                            isOpen
                              ? "border-primary/30 bg-primary/10 text-primary"
                              : "border-border bg-surface text-muted-foreground"
                          }`}
                        >
                          <Plus className="faq-toggle-icon size-4" />
                        </span>
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      aria-hidden={!isOpen}
                      inert={!isOpen}
                      className="faq-answer-panel"
                    >
                      <div className="faq-answer-inner">
                        <p className="max-w-[65ch] px-4 pt-0.5 pb-4 text-[14px] leading-[1.6] text-muted-foreground sm:px-5 sm:pb-5 sm:text-[15px]">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
