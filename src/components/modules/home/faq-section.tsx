"use client";

import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const faqs = [
  {
    question: "What is SafePath?",
    answer:
      "SafePath is a community safety platform where people can report local incidents, follow verified updates, and help neighbors stay informed.",
  },
  {
    question: "Who can see my report?",
    answer:
      "Reports are reviewed by moderators before they appear on the public incident feed. This helps keep shared information accurate and responsible.",
  },
  {
    question: "Do I need an account to report an incident?",
    answer:
      "Yes. Creating an account helps protect the platform from abuse and allows you to track, edit, or manage your own reports from your dashboard.",
  },
  {
    question: "Can I report incidents anonymously to the public?",
    answer:
      "You submit reports through your account, but public visibility is controlled through moderation and platform rules designed to prioritize safety and privacy.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (openIndex === null) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !sectionRef.current?.contains(event.target)
      ) {
        setOpenIndex(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openIndex]);

  return (
    <section
      className="border-t border-slate-100 bg-slate-50 py-20 dark:border-slate-800/80 dark:bg-slate-900/40 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Frequently Asked Questions
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Answers before you get started
          </h2>
          {/* <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400 md:text-lg">
            Everything you need to know about reporting, moderation, and using
            SafePath.
          </p> */}
        </div>

        <div ref={sectionRef} className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={faq.question}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 transition-shadow duration-300 data-[open=true]:shadow-sm dark:border-slate-800 dark:bg-slate-950/60 hover:shadow-sm"
              data-open={openIndex === index}
            >
              <button
                type="button"
                aria-expanded={openIndex === index}
                aria-controls={`faq-answer-${index}`}
                onClick={() =>
                  setOpenIndex((current) => (current === index ? null : index))
                }
                className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
              >
                <span className="flex items-center gap-3">
                  <span className="hidden md:block text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    0{index + 1}
                  </span>
                  <span className="text-xl font-semibold text-slate-900 dark:text-white">
                    {faq.question}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 text-2xl transition-transform duration-300 motion-reduce:transition-none dark:text-slate-300 ${
                    openIndex === index ? "rotate-45" : ""
                  }`}
                >
                  <Plus />
                </span>
              </button>
              <div
                id={`faq-answer-${index}`}
                aria-hidden={openIndex !== index}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${
                  openIndex === index
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="pt-2 text-lg leading-relaxed dark:text-slate-300">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
