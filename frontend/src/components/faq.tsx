"use client";

import { AnimatePresence, motion } from "motion/react";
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
      "Yes — that is the workflow. Generate or improve a draft, edit it in your own words, and preview it for the platform before approving. Your original writing is never silently overwritten by an improved version.",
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
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
        <Reveal>
          <h2
            id="faq-heading"
            className="max-w-[10ch] text-3xl font-semibold tracking-[-0.045em] text-balance sm:text-4xl"
          >
            A few good questions.
          </h2>
          <p className="mt-5 max-w-sm text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Clear answers about the workflow, your content, and the decisions
            that stay yours.
          </p>
        </Reveal>
        <Reveal>
          <div className="border-t border-border">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const buttonId = `faq-button-${index}`;
              const panelId = `faq-panel-${index}`;
              return (
                <div key={faq.question} className="border-b border-border">
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-base font-semibold transition-colors hover:text-primary"
                    >
                      {faq.question}
                      <span
                        aria-hidden="true"
                        className={`grid size-9 shrink-0 place-items-center rounded-full border border-border transition-[transform,border-color,color] duration-200 ${
                          isOpen ? "rotate-45 border-primary/50 text-primary" : ""
                        }`}
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          className="size-4"
                        >
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-6 leading-relaxed text-muted-foreground">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
