"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Reveal } from "@/components/reveal";

const faqs = [
  {
    question: "What is PostKore?",
    answer:
      "PostKore is an AI-powered social media management platform. It helps you plan, create, improve, organise, schedule, publish, and analyse content across supported platforms — with AI assistance, and the final say always in your hands.",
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
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20">
      <div className="mx-auto grid w-full max-w-5xl gap-10 px-6 py-20 sm:py-24 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <h2
            id="faq-heading"
            className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          >
            Questions, answered
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            The essentials on how PostKore works — and who stays in control
            throughout: you.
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
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-base font-semibold transition-colors hover:text-primary"
                    >
                      {faq.question}
                      <span
                        aria-hidden="true"
                        className={`grid size-8 shrink-0 place-items-center rounded-full border border-border transition-transform duration-200 ${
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
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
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
