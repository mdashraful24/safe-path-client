import {
  CarFront,
  Eye,
  Flame,
  HeartHandshake,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";

const categories = [
  {
    icon: ShieldAlert,
    title: "Theft & Robbery",
    description: "Report stolen property, break-ins, or robbery incidents quickly.",
  },
  {
    icon: Eye,
    title: "Suspicious Activity",
    description: "Flag unusual behavior so neighbors can stay alert and informed.",
  },
  {
    icon: TriangleAlert,
    title: "Harassment & Threats",
    description: "Document harassment or threatening situations for timely review.",
  },
  {
    icon: CarFront,
    title: "Road & Traffic Hazards",
    description: "Share accidents, blocked roads, or unsafe driving conditions.",
  },
  {
    icon: Flame,
    title: "Fire & Emergencies",
    description: "Highlight urgent dangers that need immediate community awareness.",
  },
  {
    icon: HeartHandshake,
    title: "Community Support",
    description: "Report vulnerable situations where neighbors may need help.",
  },
];

export default function SafetyCategoriesSection() {
  return (
    <section className="border-t border-slate-100 bg-white py-20 dark:border-slate-800/80 dark:bg-slate-950 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            What You Can Report
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Coverage for the moments that matter
          </h2>
          {/* <p className="mt-4 leading-relaxed dark:text-slate-300 md:text-xl">
            SafePath supports a wide range of community safety reports so
            important issues never go unseen.
          </p> */}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category.title}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-500/5 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-emerald-500/30"
            >
              <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400">
                <category.icon className="size-5" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 dark:text-white">
                {category.title}
              </h3>
              <p className="mt-2 text-base md:text-lg leading-relaxed dark:text-slate-300">
                {category.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
