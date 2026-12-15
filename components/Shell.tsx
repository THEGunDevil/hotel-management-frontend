"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  BedDouble,
  Building2,
  CalendarCheck,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogIn,
  Menu,
  Settings,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const HOTEL_NAME = "Demo Riverside Hotel";

type NavItem = { href: string; label: string; icon: LucideIcon };
type NavGroup = { title?: string; items: NavItem[] };

const nav: NavGroup[] = [
  {
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Front desk",
    items: [
      { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
      { href: "/admin/check-in-out", label: "Check-in / out", icon: LogIn },
      { href: "/admin/rooms", label: "Rooms", icon: BedDouble },
    ],
  },
  {
    title: "Guests & money",
    items: [
      { href: "/admin/guests", label: "Guests", icon: Users },
      { href: "/admin/payments", label: "Payments", icon: Wallet },
    ],
  },
  {
    title: "Management",
    items: [
      { href: "/admin/reports", label: "Reports", icon: BarChart3 },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

function isActive(path: string, href: string) {
  return href === "/admin" ? path === href : path.startsWith(href);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  // Close the drawer after navigating.
  useEffect(() => setOpen(false), [path]);

  // Close the drawer with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 md:flex">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-emerald-900 bg-emerald-950 px-4 py-3 text-white md:hidden">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-emerald-800/80 text-amber-300">
            <Building2 className="size-4" />
          </span>
          <span className="font-semibold tracking-tight">{HOTEL_NAME}</span>
        </div>
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="admin-sidebar"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-emerald-100 transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </header>

      {/* Backdrop (mobile) */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-stone-950/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col overflow-y-auto bg-linear-to-b from-emerald-950 via-emerald-950 to-teal-950 text-emerald-50 transition-transform duration-200 motion-reduce:transition-none md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-800/70 text-amber-300 ring-1 ring-white/10">
            <Building2 className="size-5" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate font-semibold tracking-tight">
              {HOTEL_NAME}
            </div>
            <div className="text-xs text-emerald-200/70">Admin portal</div>
          </div>
        </div>

        <nav aria-label="Admin" className="flex-1 space-y-5 px-3 pb-4">
          {nav.map((group, i) => (
            <div key={group.title ?? i} className="space-y-1">
              {group.title && (
                <p className="px-3 pb-1 text-xs font-medium text-emerald-300/60">
                  {group.title}
                </p>
              )}
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(path, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                      active
                        ? "bg-emerald-800/80 font-medium text-white"
                        : "text-emerald-100/80 hover:bg-emerald-900/80 hover:text-white"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-1.5 -left-3 w-1 rounded-r-full bg-amber-300"
                      />
                    )}
                    <Icon
                      className={`size-4 ${
                        active
                          ? "text-amber-300"
                          : "text-emerald-300/70 group-hover:text-emerald-100"
                      }`}
                    />
                    {label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-emerald-200 transition-colors hover:bg-emerald-900/80 hover:text-white"
          >
            <ExternalLink className="size-4" />
            View public website
          </Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-stone-200/70 motion-reduce:animate-none ${className}`}
    />
  );
}

type PageStateProps = {
  loading?: boolean;
  error?: unknown;
  empty?: boolean;
  onRetry?: () => void;
  children: React.ReactNode;
};

export function PageState({
  loading,
  error,
  empty,
  onRetry,
  children,
}: PageStateProps) {
  if (loading)
    return (
      <div role="status" aria-live="polite" className="space-y-4">
        <span className="sr-only">Loading…</span>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );

  if (error)
    return (
      <div
        role="alert"
        className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center"
      >
        <span className="grid size-11 place-items-center rounded-full bg-red-100 text-red-600">
          <AlertCircle className="size-5" />
        </span>
        <div className="space-y-1">
          <p className="font-semibold text-red-800">Couldn’t load this page</p>
          <p className="text-sm text-red-700/90">
            Check your connection and try again.
          </p>
        </div>
        <Button
          type="button"
          onClick={onRetry ?? (() => window.location.reload())}
          className="rounded-xl bg-emerald-900 text-white hover:bg-emerald-800"
        >
          Try again
        </Button>
      </div>
    );

  if (empty)
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
        <span className="grid size-11 place-items-center rounded-full bg-stone-100 text-stone-500">
          <Inbox className="size-5" />
        </span>
        <p className="text-sm text-stone-600">Nothing here yet.</p>
      </div>
    );

  return <>{children}</>;
}