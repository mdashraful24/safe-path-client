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
  return (
    <section className="border-t border-slate-100 bg-slate-50 py-20 dark:border-slate-800/80 dark:bg-slate-900/40 sm:py-28">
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

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-slate-200/80 bg-white p-6 open:shadow-sm dark:border-slate-800 dark:bg-slate-950/60"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
                <span className="flex items-start gap-4">
                  <span className="mt-0.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    0{index + 1}
                  </span>
                  <span className="text-lg font-semibold text-slate-900 dark:text-white">
                    {faq.question}
                  </span>
                </span>
                <span className="shrink-0 transition-transform duration-200 group-open:rotate-45 dark:text-slate-300">
                  +
                </span>
              </summary>
              <p className="mt-4 pl-9 leading-relaxed dark:text-slate-300 md:text-base">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
