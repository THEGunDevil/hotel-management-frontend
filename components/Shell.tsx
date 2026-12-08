"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BedDouble, CalendarCheck, LayoutDashboard, BarChart3, Menu, Settings, Users, Wallet, X, LogIn } from "lucide-react";
const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/rooms", label: "Rooms", icon: BedDouble },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/guests", label: "Guests", icon: Users },
  { href: "/admin/check-in-out", label: "Check-in / out", icon: LogIn },
  { href: "/admin/payments", label: "Payments", icon: Wallet },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(); const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 md:flex">
      <header className="flex items-center justify-between bg-emerald-950 p-4 text-white md:hidden">
        <b>Padma Riverside Hotel</b>
        <button aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </header>
      <aside className={`${open ? "block" : "hidden"} w-full shrink-0 bg-emerald-950 p-4 text-emerald-50 md:block md:min-h-screen md:w-60`}>
        <div className="mb-6 hidden text-lg font-semibold md:block">Padma Riverside Hotel</div>
        <nav className="space-y-1">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${path === href ? "bg-emerald-800 font-medium" : "hover:bg-emerald-900"}`}>
              <Icon className="size-4" />{label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="mt-6 block px-3 text-sm text-emerald-200 underline">View public website</Link>
      </aside>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
export const PageState = ({ loading, error, empty, children }: { loading?: boolean; error?: unknown; empty?: boolean; children: React.ReactNode }) =>
  loading ? <p className="py-12 text-center text-stone-500">Loading…</p>
  : error ? <p className="py-12 text-center text-red-600">Could not load data. Refresh the page and try again.</p>
  : empty ? <p className="py-12 text-center text-stone-500">Nothing here yet.</p> : <>{children}</>;