"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  Compass,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  ShieldAlert,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/brand/logo";
import ThemeToggle from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import UserAvatar from "@/components/ui/user-avatar";
import { useGetSession, useLogout } from "@/hooks";
import { cn, getErrorMessage } from "@/lib/utils";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { data } = useGetSession();
  const { mutate: logout, isPending } = useLogout();

  const [menuOpen, setMenuOpen] = useState(false);
  const previousPathname = useRef(pathname);

  const user = data?.data;

  useEffect(() => {
    if (previousPathname.current === pathname) return;

    previousPathname.current = pathname;
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [menuOpen]);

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

  const navLinks = [
    { href: "/incidents", label: "Incident Feed", icon: Compass },
    { href: "/contact", label: "Contact", icon: Mail },
  ];

  const isLoginActive = pathname === "/login";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/85 backdrop-blur-md dark:border-slate-800/70 dark:bg-slate-950/85 transition-all">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <Logo className="shrink-0" />

        {/* Right actions */}
        <div className="flex items-center">
          {/* Navigation Links */}
          <nav className="hidden md:flex items-center">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2 lg:text-lg font-serif rounded-full px-3 py-1.5 transition-all duration-200",
                    isActive
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                      : "hover:bg-emerald-100/40 hover:text-emerald-600 dark:text-slate-300 dark:hover:bg-emerald-950 dark:hover:text-emerald-300",
                  )}
                >
                  {/* <Icon className="size-4" /> */}
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {user ? (
            <div className="hidden md:flex items-center gap-2.5">
              <Link
                href="/dashboard"
                className={cn(
                  "flex items-center gap-2 lg:text-lg font-serif rounded-full px-3 py-1.5 transition-all duration-200",
                  pathname.startsWith("/dashboard")
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                    : "hover:bg-emerald-100/40 hover:text-emerald-600 dark:text-slate-300 dark:hover:bg-emerald-950 dark:hover:text-emerald-300",
                )}
              >
                {/* <LayoutDashboard className="size-4 text-emerald-500" /> */}
                <span>Dashboard</span>
              </Link>

              <div className="flex items-center gap-4">
                <span className="h-8 border-l border-slate-400 dark:border-slate-600 pl-1.5"></span>
                <UserAvatar
                  name={user.name}
                  imageUrl={user.imageUrl}
                  className="size-9 text-xl font-semibold rounded-full bg-linear-to-br from-slate-800 to-slate-950 dark:from-slate-100 dark:to-slate-400 text-white dark:text-black"
                />

                <ThemeToggle />

                <Button
                  variant="ghost"
                  size="lg"
                  onClick={handleLogout}
                  disabled={isPending}
                  className="hover:text-rose-600 hover:bg-rose-100 dark:hover:bg-red-950/70 rounded-full"
                  title="Log out"
                >
                  <LogOut className="size-5" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 lg:text-lg">
              <Link
                href="/login"
                className={cn(
                  "flex items-center gap-2 font-serif rounded-full px-3 py-1.5 transition-all duration-200",
                  isLoginActive
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                    : "hover:bg-emerald-100/40 hover:text-emerald-600 dark:text-slate-300 dark:hover:bg-emerald-950 dark:hover:text-emerald-300",
                )}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 px-5 py-2 text-sm lg:text-[1rem] font-semibold text-white shadow-sm shadow-emerald-500/20 transition-all duration-200 hover:shadow-md hover:shadow-emerald-500/30"
              >
                {/* <ShieldAlert className="size-4" /> */}
                <span>Join SafePath</span>
              </Link>

              <div className="pl-2">
                <ThemeToggle />
              </div>
            </div>
          )}

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="public-mobile-nav"
            className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400 md:hidden"
          >
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {menuOpen ? (
        <div
          id="public-mobile-nav"
          className="border-t border-slate-200/70 bg-white/95 backdrop-blur-md dark:border-slate-800/70 dark:bg-slate-950/95 md:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200",
                  )}
                >
                  <Icon className="size-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <div className="my-2 h-px bg-slate-200 dark:bg-slate-800" />

            {user ? (
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-900">
                  <UserAvatar
                    name={user.name}
                    imageUrl={user.imageUrl}
                    className="size-9 rounded-full bg-linear-to-br from-slate-800 to-slate-950 text-white"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    pathname.startsWith("/dashboard")
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200",
                  )}
                >
                  <LayoutDashboard className="size-4 text-emerald-500" />
                  <span>Dashboard</span>
                </Link>

                <Button
                  variant="ghost"
                  size="lg"
                  onClick={handleLogout}
                  disabled={isPending}
                  className="w-full justify-start rounded-xl px-3 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-red-950/30"
                >
                  <LogOut className="size-4" />
                  <span>{isPending ? "Exiting..." : "Log out"}</span>
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                    isLoginActive
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200",
                  )}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition-all duration-200 hover:shadow-md hover:shadow-emerald-500/30"
                >
                  <ShieldAlert className="size-4" />
                  <span>Join SafePath</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
