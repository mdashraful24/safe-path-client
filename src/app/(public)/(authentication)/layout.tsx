import Logo from "@/components/brand/logo";
import ThemeToggle from "@/components/theme/theme-toggle";

export default function AuthenticationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-56 left-1/2 size-144 -translate-x-1/2 rounded-full bg-emerald-400/15 blur-3xl dark:bg-emerald-500/10" />
        <div className="absolute -right-48 top-1/3 size-96 rounded-full bg-cyan-300/15 blur-3xl dark:bg-cyan-500/10" />
        <div className="absolute -bottom-64 -left-48 size-128 rounded-full bg-teal-300/15 blur-3xl dark:bg-teal-500/10" />
      </div>

      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo className="shrink-0" />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pt-18 pb-8 sm:px-6 sm:pb-12">
        <div className="w-full max-w-md">{children}</div>
      </main>

      {/* <footer className="px-5 pb-5 text-center text-xs text-slate-500 sm:px-8 sm:pb-7 dark:text-slate-500">
        &copy; 2026 SafePath. Safer communities start together.
      </footer> */}
    </div>
  );
}
