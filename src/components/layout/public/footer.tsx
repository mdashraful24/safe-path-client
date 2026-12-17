import Link from "next/link";
import Logo from "@/components/brand/logo";

const footerSections = [
  {
    title: "Platform",
    links: [
      { label: "Live Incidents", href: "/incidents" },
      { label: "Report an Incident", href: "/dashboard/incidents/new" },
      { label: "My Reports", href: "/dashboard/incidents" },
      { label: "Contact Us", href: "/contact" },
      // { label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/register" },
      { label: "Verify Account", href: "/register/verify-account" },
      { label: "Profile Settings", href: "/dashboard/profile" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms-of-service" },
      { label: "Cookie Policy", href: "/cookie-policy" },
      { label: "Community Guidelines", href: "/community-guidelines" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-slate-50 dark:border-slate-800/80 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 pt-10 pb-8 sm:gap-10 sm:pt-12 md:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Logo />
            <p className="mt-2 lg:max-w-sm text-base leading-relaxed sm:text-lg dark:text-slate-400">
              A community-powered platform for reporting and tracking verified
              local safety incidents in real time.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
              Live community network
            </div>
          </div>

          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-bold uppercase tracking-widest sm:text-base dark:text-slate-400">
                {section.title}
              </h3>
              <ul className="mt-2 flex flex-col gap-1 text-sm sm:mt-2 sm:gap-3 sm:text-base">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="block py-1.5 leading-snug transition-colors hover:text-emerald-600 sm:inline sm:py-0 dark:text-slate-400 dark:hover:text-emerald-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-1 border-t border-slate-200/80 py-5 dark:border-slate-800/80 md:flex-row items-center justify-center md:justify-between">
          <p className="dark:text-slate-400">
            &copy; 2026 SafePath. All rights reserved.
          </p>
          <p className="dark:text-slate-400">Built for safer communities.</p>
        </div>
      </div>
    </footer>
  );
}
