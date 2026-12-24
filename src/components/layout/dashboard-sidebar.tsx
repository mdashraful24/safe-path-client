"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  Compass,
  FileText,
  GitPullRequest,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  PlusCircle,
  ShieldAlert,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "@/components/brand/logo";
import { toast } from "@/components/ui/toast";
import UserAvatar from "@/components/ui/user-avatar";
import { useGetMe, useLogout } from "@/hooks";
import { cn, getErrorMessage } from "@/lib/utils";

interface DashboardSidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export default function DashboardSidebar({
  mobileOpen = false,
  onMobileClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data } = useGetMe();
  const { mutate: logout, isPending: logoutPending } = useLogout();

  const user = data?.data;
  const role = user?.role;

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        queryClient.removeQueries({ queryKey: ["USER"] });
        toast.add({
          title: "Logged out",
          description: "You have been signed out.",
          type: "success",
        });
        router.push("/login");
      },
      onError: (error) => {
        toast.add({
          title: "Logout failed",
          description: getErrorMessage(error),
          type: "error",
        });
      },
    });
  };

  const mainLinks = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/incidents", label: "My reports", icon: FileText },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ];

  const adminLinks = [
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/incidents", label: "Incidents queue", icon: ShieldAlert },
    {
      href: "/admin/deletion-requests",
      label: "Deletion requests",
      icon: Trash2,
    },
    {
      href: "/admin/contacts",
      label: "Contact messages",
      icon: Mail,
    },
  ];

  const adminOnlyLinks = [
    {
      href: "/admin/change-request",
      label: "Change requests",
      icon: GitPullRequest,
    },
  ];

  const superAdminLinks = [
    {
      href: "/super-admin",
      label: "Super Admin",
      icon: KeyRound,
    },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/dashboard") return pathname === href;
    return pathname.startsWith(href);
  };

  const content = (
    <div className="min-h-screen flex flex-col justify-between p-3">
      <div className="flex flex-col gap-6">
        {/* Top Header & Logo */}
        <div className="flex items-center justify-between px-2 pt-2">
          <Logo />
          {onMobileClose && (
            <button
              type="button"
              onClick={onMobileClose}
              className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-500 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
              aria-label="Close sidebar"
            >
              <X className="size-5" />
            </button>
          )}
        </div>

        {/* Quick Report Action */}
        {/* <div className="px-1">
          <Link
            href="/dashboard/incidents/new"
            onClick={onMobileClose}
            className="flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white shadow-sm duration-200 rounded-full bg-emerald-600 shadow-emerald-500/25 transition-all hover:-translate-y-0.5 hover:bg-emerald-500 hover:shadow-xl hover:shadow-emerald-500/40"
          >
            <PlusCircle className="size-4" />
            <span>Report Incident</span>
          </Link>
        </div> */}

        {/* Navigation Sections */}
        <nav className="flex flex-col gap-5 px-1 overflow-y-auto max-h-[calc(100vh-170px)] scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {/* Main menu */}
          <div className="flex flex-col gap-0.5">
            <span className="px-3 text-sm font-bold uppercase tracking-wider dark:text-slate-300 pb-1">
              Menu
            </span>
            {mainLinks.map((link) => {
              const active = isLinkActive(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onMobileClose}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200",
                    active
                      ? "bg-slate-900 text-white dark:bg-emerald-500/15 dark:text-emerald-400 font-semibold shadow-sm"
                      : "hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-emerald-500/15 dark:hover:text-slate-100",
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4 shrink-0",
                      active
                        ? "text-emerald-400"
                        : "group-hover:text-slate-600",
                    )}
                  />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Admin menu (if applicable) */}
          {(role === "ADMIN" || role === "SUPER_ADMIN") && (
            <div className="flex flex-col gap-0.5 pt-1">
              <span className="px-3 text-sm font-bold uppercase tracking-wider dark:text-slate-300 pb-1">
                Administration
              </span>
              {adminLinks.map((link) => {
                const active = isLinkActive(link.href);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onMobileClose}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 capitalize transition-all duration-200",
                      active
                        ? "bg-slate-900 text-white dark:bg-emerald-500/15 dark:text-emerald-400 font-semibold shadow-sm"
                        : "hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-emerald-500/15 dark:hover:text-slate-100",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active
                          ? "text-emerald-400"
                          : "group-hover:text-slate-600",
                      )}
                    />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
              {role === "ADMIN" &&
                adminOnlyLinks.map((link) => {
                  const active = isLinkActive(link.href);
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={onMobileClose}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200",
                        active
                          ? "bg-slate-900 text-white dark:bg-emerald-500/15 dark:text-emerald-400 font-semibold shadow-sm"
                          : "hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-emerald-500/15 dark:hover:text-slate-100",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-4 shrink-0",
                          active
                            ? "text-emerald-400"
                            : "group-hover:text-slate-600",
                        )}
                      />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
            </div>
          )}

          {/* Super admin section */}
          {role === "SUPER_ADMIN" && (
            <div className="flex flex-col gap-0.5 pt-1">
              <span className="px-3 text-sm font-bold uppercase tracking-wider dark:text-slate-300 pb-1">
                Super Admin
              </span>
              {superAdminLinks.map((link) => {
                const active = isLinkActive(link.href);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onMobileClose}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200",
                      active
                        ? "bg-slate-900 text-white dark:bg-emerald-500/15 dark:text-emerald-400 font-semibold shadow-sm"
                        : "hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-emerald-500/15 dark:hover:text-slate-100",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active
                          ? "text-emerald-400"
                          : "group-hover:text-slate-600",
                      )}
                    />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Public shortcut */}
          <div className="flex flex-col gap-0.5 pt-1">
            <span className="px-3 text-sm font-bold uppercase tracking-wider dark:text-slate-300 pb-1">
              Community
            </span>
            <Link
              href="/incidents"
              onClick={onMobileClose}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200",
                isLinkActive("/incidents")
                  ? "bg-slate-900 text-white dark:bg-emerald-500/15 dark:text-emerald-400 font-semibold shadow-sm"
                  : "hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-emerald-500/15 dark:hover:text-slate-100",
              )}
            >
              <Compass className="size-4 shrink-0" />
              <span>Browse Public Feed</span>
            </Link>
          </div>
        </nav>
      </div>

      {/* User Card & Logout at bottom */}
      <div className="border-t border-slate-200/80 dark:border-slate-800 pt-4 px-1">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-2.5 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
          <div
            // href="/dashboard/profile"
            // onClick={onMobileClose}
            className="flex items-center gap-2 overflow-hidden flex-1 group"
          >
            <UserAvatar
              name={user?.name ?? "User"}
              imageUrl={user?.imageUrl}
              variant="sidebar"
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[0.9rem] font-semibold dark:text-white">
                {user?.name ?? "User"}
              </span>
              <span className="w-fit max-w-full truncate rounded-full border border-slate-200/50 bg-emerald-100 px-2 font-serif text-xs capitalize text-slate-600 dark:border-slate-700/50 dark:bg-emerald-700 dark:text-white">
                {role ? role.replace("_", " ").toLowerCase() : "account"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={logoutPending}
            title="Log out"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden md:flex w-64 lg:w-72 flex-col shrink-0 border-r border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900/90 sticky top-0 h-screen z-30">
        {content}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
            onClick={onMobileClose}
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-white dark:bg-slate-900 shadow-2xl transition-transform animate-in slide-in-from-left">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
