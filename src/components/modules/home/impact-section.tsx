import { Clock3, MapPinned, ShieldCheck, Users } from "lucide-react";

const stats = [
  {
    icon: ShieldCheck,
    value: "Verified",
    label: "Reports reviewed by moderators",
  },
  {
    icon: Clock3,
    value: "Real-time",
    label: "Updates as incidents are approved",
  },
  {
    icon: Users,
    value: "Community",
    label: "Built for neighbors helping neighbors",
  },
  {
    icon: MapPinned,
    value: "Local",
    label: "Area-focused safety awareness",
  },
];

export default function ImpactSection() {
  return (
    <section className="bg-slate-900 py-20 text-white dark:bg-slate-950 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-emerald-400">
              Community Impact
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              A safer neighborhood is built together
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-50/90 dark:text-slate-300 md:text-lg">
              SafePath turns individual reports into shared awareness. When
              people speak up and moderators verify the details, communities get
              the clarity they need to act with confidence.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-700/80 bg-slate-800/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/5"
              >
                <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-white/15 text-white dark:bg-emerald-500/15 dark:text-emerald-300">
                  <stat.icon className="size-5" />
                </div>
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="mt-1 leading-relaxed text-emerald-50/85 dark:text-slate-300">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
