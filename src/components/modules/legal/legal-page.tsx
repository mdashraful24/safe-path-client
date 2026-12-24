import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import LegalToc from "./legal-toc";

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

export interface LegalPageProps {
  eyebrow: string;
  title: string;
  description: string;
  lastUpdated: string;
  icon: LucideIcon;
  accent?: "emerald" | "sky" | "amber" | "rose";
  sections: LegalSection[];
}

const accentStyles = {
  emerald: {
    badge: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
    glow: "bg-emerald-500/20",
    marker:
      "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  },
  sky: {
    badge: "bg-sky-500/10 text-sky-300 ring-sky-500/30",
    glow: "bg-sky-500/20",
    marker: "bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:text-sky-400",
  },
  amber: {
    badge: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
    glow: "bg-amber-500/20",
    marker:
      "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
  },
  rose: {
    badge: "bg-rose-500/10 text-rose-300 ring-rose-500/30",
    glow: "bg-rose-500/20",
    marker: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
  },
} as const;

export default function LegalPage({
  eyebrow,
  title,
  description,
  lastUpdated,
  icon: Icon,
  accent = "emerald",
  sections,
}: LegalPageProps) {
  const styles = accentStyles[accent];

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ring-1",
                  styles.badge,
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {eyebrow}
              </div>
              <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                {title}
              </h1>
              <p className="mt-4 leading-relaxed tracking-wide text-slate-300 text-xl">
                {description}
              </p>
            </div>

            <div className="flex w-fit flex-col gap-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-[0.7rem] font-semibold uppercase tracking-widest text-slate-300">
                Last updated
              </p>
              <p className="font-semibold">{lastUpdated}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-[275px_minmax(0,1fr)] lg:gap-10">
          <aside className="hidden lg:block lg:sticky lg:top-24">
            <LegalToc
              sections={sections.map(({ id, title: sectionTitle }) => ({
                id,
                title: sectionTitle,
              }))}
            />
          </aside>

          <article className="min-w-0">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="px-6 py-8">
                {sections.map((section, index) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className={cn(
                      "scroll-mt-28",
                      index > 0 &&
                        "pt-10 dark:border-slate-800/80",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg text-[1rem] font-bold ring-1",
                          styles.marker,
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {section.title}
                      </h2>
                    </div>
                    <div className="mt-3 space-y-3 pl-10 text-[1.05rem] leading-7 text-slate-600 dark:text-slate-300 [&_a]:font-medium [&_a]:text-emerald-600 [&_a]:underline [&_a]:underline-offset-4 dark:[&_a]:text-emerald-400 [&_li]:ml-1 [&_strong]:font-semibold [&_strong]:text-slate-900 dark:[&_strong]:text-white [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
                      {section.content}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
