"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarCheck,
  Clock,
  LogOut,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import ConfirmDialog from "./ConfirmDialog";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageToggle } from "./LanguageToggle";
import { fetchCurrentUser, logoutRequest } from "@/lib/authApi";
import { useSiteSettings } from "@/lib/queries";
import { telHref } from "@/lib/siteSettings";

const NAV = [
  { href: "/#rooms", label: "Rooms", match: "/" },
  { href: "/amenities", label: "Amenities", match: "/amenities" },
  { href: "/about", label: "About & Contact", match: "/about" },
  { href: "/my-bookings", label: "My Bookings", match: "/my-bookings" },
];

function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const site = useSiteSettings();

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]); // eslint-disable-line react-hooks/set-state-in-effect

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const logout = useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["user"] });
      queryClient.removeQueries({ queryKey: ["bookings"] });
      setLogoutOpen(false);
      setMenuOpen(false);
      router.replace("/auth/login");
      router.refresh();
    },
  });

  const isActive = (href: string, match: string) =>
    match === "/" ? pathname === "/" : pathname.startsWith(match);

  const isStaff = user?.role === "admin" || user?.role === "staff";

  return (
    <>
      {/* Slim contact strip */}
      <div className="hidden bg-forest-950 text-cream-100/80 md:block">
        <div className="site-container flex h-9 items-center justify-between text-[0.72rem] font-medium">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-gold-400" />
              {site.address}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-gold-400" />
              Front desk open 24 hours
            </span>
          </div>
          <a
            href={telHref(site.phone)}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <Phone className="size-3.5 text-gold-400" />
            {site.phone}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-forest-950/8 bg-cream-50/95 text-forest-950 backdrop-blur-md">
        <div className="site-container flex h-14 items-center justify-between gap-2 sm:h-18 sm:gap-4">
          <Link
            href="/"
            className="group flex min-w-0 items-center gap-2 rounded-xl sm:gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest-600"
            aria-label={`${site.hotel_name} home`}
          >
            <span className="grid size-10 place-items-center rounded-xl bg-forest-900 text-gold-400 shadow-sm transition-colors group-hover:bg-forest-800">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="size-5"
                aria-hidden="true"
              >
                <path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-5h6v5M9 11h.01M15 11h.01" />
              </svg>
            </span>
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate font-display text-lg font-semibold tracking-tight sm:text-xl">
                {site.hotel_name}
              </span>
              <span className="mt-1 hidden text-[0.62rem] sm:block font-bold tracking-[0.22em] text-clay-600 uppercase">
                {site.tagline}
              </span>
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV.map(({ href, label, match }) => {
              const active = isActive(href, match);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "text-forest-950"
                      : "text-ink-500 hover:bg-forest-950/4 hover:text-forest-950"
                  }`}
                >
                  {label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3.5 -bottom-0.75 h-0.5 rounded-full bg-clay-500 transition-opacity ${
                      active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageToggle className="hidden sm:inline-flex" />
            <ThemeToggle />
            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                {isStaff && (
                  <Link
                    href="/admin"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-forest-950/12 px-3 text-xs font-semibold text-forest-900 transition-colors hover:bg-forest-950/5"
                  >
                    <ShieldCheck className="size-3.5" />
                    {user?.role === "admin" ? "Admin" : "Staff portal"}
                  </Link>
                )}
                <Link
                  href="/my-bookings"
                  className="inline-flex h-9 max-w-40 items-center gap-2 rounded-lg bg-forest-950/5 px-3 text-xs font-semibold text-forest-950 transition-colors hover:bg-forest-950/10"
                >
                  <span className="grid size-5 place-items-center rounded-full bg-forest-800 text-[0.6rem] font-bold text-cream-50">
                    {(user.user_name || "G").trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="truncate">
                    {user.user_name || "My account"}
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label="Sign out"
                  title="Sign out"
                  onClick={() => {
                    logout.reset();
                    setLogoutOpen(true);
                  }}
                  className="grid size-9 cursor-pointer place-items-center rounded-lg text-ink-500 transition-colors hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="size-4" />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/auth/login"
                  className="inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-forest-950/5"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/register"
                  className="site-btn-primary h-10 px-4"
                >
                  Book a stay
                </Link>
              </div>
            )}

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((v) => !v)}
              className="grid size-10 cursor-pointer place-items-center rounded-xl border border-forest-950/10 text-forest-950 transition-colors hover:bg-forest-950/5 lg:hidden"
            >
              {menuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        {menuOpen && (
          <div
            id="mobile-nav"
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-forest-950/8 bg-cream-50 px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-lg sm:px-5 lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV.map(({ href, label, match }) => {
                const active = isActive(href, match);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-forest-900 text-cream-50"
                        : "text-forest-950 hover:bg-forest-950/5"
                    }`}
                  >
                    {label}
                    {active && (
                      <span className="size-1.5 rounded-full bg-gold-400" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 flex items-center justify-center border-t border-forest-950/8 pt-3">
              <LanguageToggle />
            </div>
            <div className="mt-4 flex flex-col gap-2 border-t border-forest-950/8 pt-4">
              {user ? (
                <>
                  <div className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-3 text-sm">
                    <span className="grid size-8 place-items-center rounded-full bg-forest-800 text-xs font-bold text-cream-50">
                      {(user.user_name || "G").trim().charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-forest-950">
                        {user.user_name || "Guest"}
                      </p>
                      <p className="truncate text-xs text-ink-500">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  {isStaff && (
                    <Link href="/admin" className="site-btn-ghost w-full">
                      <ShieldCheck className="size-4" />
                      {user?.role === "admin"
                        ? "Open admin dashboard"
                        : "Open staff portal"}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      logout.reset();
                      setMenuOpen(false);
                      setLogoutOpen(true);
                    }}
                    className="site-btn-ghost w-full text-red-700 hover:border-red-200 hover:bg-red-50"
                  >
                    <LogOut className="size-4" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/auth/login" className="site-btn-ghost w-full">
                    <UserRound className="size-4" />
                    Sign in
                  </Link>
                  <Link
                    href="/auth/register"
                    className="site-btn-primary w-full"
                  >
                    <CalendarCheck className="size-4" />
                    Create a guest account
                  </Link>
                </>
              )}
              <a
                href={telHref(site.phone)}
                className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-500"
              >
                <Phone className="size-3.5" />
                Call the front desk: {site.phone}
              </a>
            </div>
          </div>
        )}
      </header>

      <ConfirmDialog
        open={logoutOpen}
        title="Sign out of your account?"
        message={
          logout.isError
            ? `Logout failed: ${logout.error.message}`
            : "You will need to sign in again to see your bookings."
        }
        variant="default"
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        loadingLabel="Signing out..."
        isLoading={logout.isPending}
        onConfirm={() => logout.mutate()}
        onCancel={() => {
          setLogoutOpen(false);
          logout.reset();
        }}
      />
    </>
  );
}

export default Header;
