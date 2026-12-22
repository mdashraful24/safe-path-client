import { Compass, PlusCircle } from "lucide-react";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="flex min-h-[calc(100vh-4rem)]">
      <div className="relative flex w-full flex-col overflow-hidden bg-linear-to-b from-emerald-50 via-white to-slate-100 text-slate-900 dark:bg-slate-900 dark:bg-none dark:text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05] bg-[radial-gradient(#0f172a_1.5px,transparent_1.5px)] bg-size-[24px_24px] dark:bg-[radial-gradient(#fff_1.5px,transparent_1.5px)] dark:opacity-[0.06]"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 size-150 rounded-full bg-emerald-400/20 blur-[120px] dark:bg-emerald-500/15"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 right-10 size-100 rounded-full bg-emerald-200/40 blur-[100px] dark:bg-slate-800/40"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-500/10 px-4 py-1.5 font-semibold text-emerald-700 backdrop-blur-md dark:border-emerald-500/30 dark:text-emerald-400">
            <span className="size-2 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" />
            <span>SafePath Live Community Network</span>
          </div>

          <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl sm:leading-none">
            Safety awareness starts with a{" "}
            <span className="bg-linear-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent dark:from-emerald-400 dark:via-teal-300 dark:to-emerald-200">
              single report.
            </span>
          </h1>

          <p className="mt-6 max-w-4xl text-balance text-xl md:text-2xl leading-relaxed dark:text-slate-300">
            Empowering citizens and neighborhoods with verified, crowd-sourced
            safety intelligence. Report hazards, track local alerts, and
            safeguard your streets together.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-7 py-3 text-lg font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:-translate-y-0.5 hover:bg-emerald-500 hover:shadow-xl hover:shadow-emerald-500/40"
            >
              <PlusCircle className="size-4" />
              <span>Get started free</span>
            </Link>
            <Link
              href="/incidents"
              className="inline-flex items-center gap-2.5 rounded-full border-2 border-slate-300 bg-white/80 px-7 py-3 text-lg font-semibold text-slate-700 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:text-emerald-600 dark:border-slate-600 hover:border-emerald-600 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:text-emerald-400 dark:hover:bg-slate-800"
            >
              <Compass className="size-4 text-emerald-600 dark:text-emerald-400" />
              <span>Browse live incidents</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 sm:gap-12 mt-12 md:mt-16">
            <div className="flex flex-col items-center">
              <span className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                100%
              </span>
              <span className="mt-1 text-sm font-medium uppercase tracking-wider dark:text-slate-300">
                Moderator Verified
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                &lt; 1 min
              </span>
              <span className="mt-1 text-sm font-medium uppercase tracking-wider dark:text-slate-300">
                Quick Report Flow
              </span>
            </div>
            <div className="col-span-2 flex flex-col items-center sm:col-span-1">
              <span className="text-2xl font-extrabold text-emerald-600 sm:text-3xl dark:text-emerald-400">
                24 / 7
              </span>
              <span className="mt-1 text-sm font-medium uppercase tracking-wider dark:text-slate-300">
                Continuous Monitoring
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
