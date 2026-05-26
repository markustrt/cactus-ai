"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ListChecks, Sparkles, Timer } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Today", icon: Home },
  { href: "/tasks", label: "Tasks", icon: ListChecks },
  { href: "/planner", label: "Plan", icon: Sparkles },
  { href: "/focus", label: "Focus", icon: Timer },
];

export function AppShell({
  children,
  title,
  subtitle,
  action,
  showSignOut = true,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  showSignOut?: boolean;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen overflow-hidden">
      <div className="app-grid pointer-events-none fixed inset-0" />
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-24 border-r border-white/10 bg-black/20 px-4 py-5 backdrop-blur-2xl lg:block">
        <Link
          href="/"
          className="mx-auto flex size-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/[0.12]"
          aria-label="Cactus AI home"
        >
          <span className="text-xl font-black text-primary">C</span>
        </Link>
        <nav className="mt-8 flex flex-col gap-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted-foreground transition",
                  active
                    ? "bg-primary text-primary-foreground shadow-[0_0_28px_rgba(74,222,128,0.22)]"
                    : "hover:bg-white/[0.08] hover:text-foreground",
                )}
              >
                <Icon className="size-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="relative z-10 lg:pl-24">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-background/[0.68] px-4 py-4 backdrop-blur-2xl sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">Cactus AI</p>
              <h1 className="mt-1 truncate text-2xl font-semibold sm:text-3xl">{title}</h1>
              {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {action}
              {showSignOut ? <SignOutButton /> : null}
            </div>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100vh-88px)] max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-background/[0.88] px-2 pt-2 backdrop-blur-2xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-white/[0.08]",
                )}
              >
                <Icon className="size-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
