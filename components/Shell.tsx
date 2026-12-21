"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  BarChart3,
  BedDouble,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  RefreshCw,
  ScrollText,
  Search,
  Settings,
  UserCog,
  Users,
  UsersRound,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ConfirmDialog";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useAdminLang } from "@/lib/adminI18n";
import { fetchCurrentUser, logoutRequest } from "@/lib/authApi";
import { getBookings, today } from "@/lib/api";
import { isAdmin } from "@/lib/permissions";
import { useGlobalSearch, useSiteSettings } from "@/lib/queries";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  badge?: "pending";
};
type NavGroup = { title?: string; items: NavItem[] };

const nav: NavGroup[] = [
  {
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Front desk",
    items: [
      { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
      { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck, badge: "pending" },
      { href: "/admin/bookings/new", label: "New booking", icon: CalendarPlus },
      { href: "/admin/check-in-out", label: "Check-in / out", icon: LogIn },
      { href: "/admin/check-in-out/walk-in", label: "Walk-in check-in", icon: LogIn },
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
      { href: "/admin/users", label: "Users", icon: UsersRound, adminOnly: true },
      { href: "/admin/staff", label: "Staff", icon: UserCog, adminOnly: true },
      { href: "/admin/reports", label: "Reports", icon: BarChart3, adminOnly: true },
      { href: "/admin/night-audit", label: "Night audit", icon: ClipboardCheck, adminOnly: true },
      { href: "/admin/audit", label: "Audit log", icon: ScrollText, adminOnly: true },
      { href: "/admin/settings", label: "Settings", icon: Settings, adminOnly: true },
    ],
  },
];

function visibleNav(admin: boolean): NavGroup[] {
  return nav
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => !i.adminOnly || admin),
    }))
    .filter((g) => g.items.length > 0);
}

function isActive(path: string, href: string) {
  const matches = (target: string) =>
    path === target || (target !== "/admin" && path.startsWith(target + "/"));
  return matches(href) && !nav.some((group) =>
    group.items.some((item) => item.href.length > href.length && matches(item.href)));
}

function BrandMark({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-5h6v5M9 11h.01M15 11h.01" />
    </svg>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const site = useSiteSettings();
  const { t } = useAdminLang();
  const [open, setOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);

  const isLoginPage = path === "/admin/login";

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: !isLoginPage,
  });

  const admin = isAdmin(user);

  // Shared with useBookings so the badge stays in sync after mutations.
  const bookings = useQuery({
    queryKey: ["bookings"],
    queryFn: getBookings,
    enabled: !isLoginPage && !!user,
    staleTime: 30 * 1000,
  });
  const pendingCount = useMemo(
    () => (bookings.data ?? []).filter((b) => b.status === "Pending").length,
    [bookings.data],
  );
  const overdueCount = useMemo(
    () =>
      (bookings.data ?? []).filter(
        (b) => b.status === "Checked-in" && b.check_out < today(),
      ).length,
    [bookings.data],
  );

  const groups = visibleNav(admin);
  const allItems = groups.flatMap((g) => g.items);

  const logout = useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      qc.removeQueries({ queryKey: ["user"] });
      qc.removeQueries({ queryKey: ["bookings"] });
      setLogoutOpen(false);
      router.replace("/admin/login");
      router.refresh();
    },
  });

  useEffect(() => setOpen(false), [path]); // eslint-disable-line react-hooks/set-state-in-effect

  useEffect(() => {
    if (!open) return;
    const mobile = window.matchMedia("(max-width: 1023px)");
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousOverscroll = root.style.overscrollBehavior;
    const updateScrollLock = () => {
      if (mobile.matches) {
        root.style.overflow = "hidden";
        root.style.overscrollBehavior = "none";
      } else {
        root.style.overflow = previousOverflow;
        root.style.overscrollBehavior = previousOverscroll;
        setOpen(false);
      }
    };
    updateScrollLock();
    mobile.addEventListener("change", updateScrollLock);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previousOverflow;
      root.style.overscrollBehavior = previousOverscroll;
      mobile.removeEventListener("change", updateScrollLock);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The sign-in page must not show the dashboard chrome.
  if (isLoginPage) return <>{children}</>;

  const current = allItems.find((i) => isActive(path, i.href));

  const badgeFor = (item: NavItem) =>
    item.badge === "pending" && pendingCount > 0 ? (
      <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-gold-400 px-1.5 py-0.5 text-[0.65rem] font-bold text-forest-950">
        {pendingCount}
      </span>
    ) : null;

  return (
    <div className="admin-shell min-h-dvh bg-sand-50 text-forest-950 lg:flex">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-white/10 bg-forest-950 px-3 text-white sm:px-4 lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-gold-400">
            <BrandMark className="size-4" />
          </span>
          <span className="max-w-[8.5rem] truncate text-sm font-bold tracking-tight sm:max-w-none">
            {site.hotel_name}
          </span>
          <span className="hidden rounded-full bg-white/10 px-2 py-0.5 text-[0.6rem] font-bold tracking-wider text-gold-300 uppercase sm:inline-flex">
            {t(admin ? "Admin" : "Staff")}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <LanguageToggle tone="dark" className="hidden border-transparent bg-transparent sm:inline-flex" />
          <ThemeToggle tone="dark" className="border-transparent" />
          <button
            type="button"
            aria-label={t("Search")}
            onClick={() => { setOpen(false); setMobileSearch((v) => !v); }}
            className="grid size-9 cursor-pointer place-items-center rounded-lg text-cream-100 transition-colors hover:bg-white/10"
          >
            {mobileSearch ? <X className="size-5" /> : <Search className="size-5" />}
          </button>
          <button
            type="button"
            aria-label={t(open ? "Close menu" : "Open menu")}
            aria-expanded={open}
            aria-controls="admin-sidebar"
            onClick={() => { setMobileSearch(false); setOpen((v) => !v); }}
            className="grid size-9 cursor-pointer place-items-center rounded-lg text-cream-100 transition-colors hover:bg-white/10"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </header>

      {mobileSearch && (
        <div className="sticky top-14 z-30 border-b border-forest-950/8 bg-sand-50/95 p-3 backdrop-blur lg:hidden">
          <GlobalSearch admin={admin} autoFocus onNavigate={() => setMobileSearch(false)} />
        </div>
      )}

      {/* Mobile backdrop */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-forest-950/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(20rem,88vw)] flex-col overflow-y-auto overscroll-contain bg-forest-950 text-cream-100 transition-transform duration-200 motion-reduce:transition-none lg:visible lg:sticky lg:top-0 lg:w-64 lg:shrink-0 lg:translate-x-0 ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="site-grain sticky top-0 z-10 flex items-center gap-3 border-b border-white/8 bg-forest-950 px-5 py-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-gold-400 ring-1 ring-white/10">
            <BrandMark className="size-5" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate font-display text-lg font-semibold text-white">
              {site.hotel_name}
            </div>
            <div className="mt-0.5 text-[0.62rem] font-bold tracking-[0.18em] text-gold-400/80 uppercase">
              {t(admin ? "Management" : "Staff portal")}
            </div>
          </div>
          <button
            type="button"
            aria-label={t("Close menu")}
            onClick={() => setOpen(false)}
            className="ml-auto grid size-8 cursor-pointer place-items-center rounded-lg text-cream-100/70 hover:bg-white/10 lg:hidden"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav aria-label="Admin" className="flex-1 space-y-5 px-3 py-5">
          {groups.map((group, i) => (
            <div key={group.title ?? i} className="space-y-1">
              {group.title && (
                <p className="px-3 pb-1.5 text-[0.6rem] font-bold tracking-[0.2em] text-cream-100/40 uppercase">
                  {t(group.title)}
                </p>
              )}
              {group.items.map(({ href, label, icon: Icon, ...rest }) => {
                const active = isActive(path, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-white/10 text-white shadow-inner"
                        : "text-cream-100/65 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2 -left-3 w-1 rounded-r-full bg-gold-400"
                      />
                    )}
                    <Icon
                      className={`size-4 shrink-0 ${
                        active
                          ? "text-gold-400"
                          : "text-cream-100/45 group-hover:text-cream-100"
                      }`}
                    />
                    {t(label)}
                    {href === "/admin/check-in-out" && overdueCount > 0 ? (
                      <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[0.65rem] font-bold text-white">
                        {overdueCount}
                      </span>
                    ) : (
                      badgeFor({ href, label, icon: Icon, ...rest }) ??
                      (active && (
                        <ChevronRight className="ml-auto size-3.5 text-gold-400/70" />
                      ))
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="space-y-2 border-t border-white/8 p-3">
          <div className="px-3 py-1 sm:hidden"><LanguageToggle tone="dark" /></div>
          {user && (
            <div className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gold-400 text-xs font-bold text-forest-950">
                {(user.user_name || "S").trim().charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {user.user_name || "Staff"}
                </p>
                <p className="truncate text-[0.65rem] text-cream-100/50 capitalize">
                  {t(user.role)}
                </p>
              </div>
              <button
                type="button"
                aria-label={t("Sign out")}
                title={t("Sign out")}
                onClick={() => {
                  logout.reset();
                  setLogoutOpen(true);
                }}
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-cream-100/60 transition-colors hover:bg-red-500/15 hover:text-red-300"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          )}
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-cream-100/60 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="size-4" />
            {t("View public website")}
          </Link>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 hidden h-14 items-center justify-between gap-4 border-b border-forest-950/8 bg-sand-50/90 px-6 backdrop-blur-md lg:flex lg:px-8">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-ink-500">{t("Admin")}</span>
            <ChevronRight className="size-3.5 text-ink-500/40" />
            <span className="font-bold text-forest-950">
              {t(current?.label ?? "Dashboard")}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <GlobalSearch admin={admin} />
            <LanguageToggle />
            <ThemeToggle />
            <span className="hidden h-4 w-px bg-forest-950/10 lg:block" />
            <Link
              href="/"
              className="hidden items-center gap-1.5 text-xs font-semibold text-ink-500 transition-colors hover:text-forest-900 lg:inline-flex"
            >
              <ExternalLink className="size-3.5" />
              {t("Public site")}
            </Link>
            <span className="hidden h-4 w-px bg-forest-950/10 lg:block" />
            <div className="flex items-center gap-2 text-xs font-semibold text-forest-950">
              <span className="grid size-7 place-items-center rounded-full bg-forest-900 text-[0.65rem] font-bold text-gold-400">
                {(user?.user_name || "S").trim().charAt(0).toUpperCase()}
              </span>
              <span className="hidden lg:inline">
                {user?.user_name || t("Staff")}
              </span>
            </div>
          </div>
        </header>

        <main className="admin-main min-w-0 flex-1 p-4 sm:px-6 sm:pt-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>

      {/* Mobile quick bar */}
      <nav
        aria-label={t("Menu")}
        className={`admin-mobile-nav fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 items-stretch border-t border-forest-950/10 bg-white px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-18px_rgba(8,37,28,0.5)] lg:hidden ${open ? "invisible" : ""}`}
      >
        {[
          { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
          { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
          { href: "/admin/check-in-out", label: "Check-in", icon: LogIn },
        ].map(({ href, label, icon: Icon }) => {
          const active = path === href || (href !== "/admin" && path.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[0.62rem] font-semibold transition-colors ${
                active
                  ? "bg-forest-50 text-forest-800"
                  : "text-ink-500 hover:bg-sand-50"
              }`}
            >
              <span className="relative">
                <Icon className="size-5" />
                {href === "/admin/bookings" && pendingCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 grid min-w-4 place-items-center rounded-full bg-gold-400 px-0.5 text-[0.55rem] font-bold text-forest-950">
                    {pendingCount}
                  </span>
                )}
              </span>
              <span className="truncate">{t(label)}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => { setMobileSearch(false); setOpen(true); }}
          aria-label={t("Open menu")}
          className="flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[0.62rem] font-semibold text-ink-500 transition-colors hover:bg-sand-50"
        >
          <Menu className="size-5" />
          <span>{t("Menu")}</span>
        </button>
      </nav>

      <ConfirmDialog
        open={logoutOpen}
        title={t("Sign out of the admin portal?")}
        message={
          logout.isError
            ? `${t("Logout failed:")} ${logout.error.message}`
            : t("You will need to sign in again to manage bookings, rooms and payments.")
        }
        confirmLabel={t("Sign out")}
        cancelLabel={t("Stay signed in")}
        loadingLabel={t("Signing out...")}
        isLoading={logout.isPending}
        onConfirm={() => logout.mutate()}
        onCancel={() => {
          setLogoutOpen(false);
          logout.reset();
        }}
      />
    </div>
  );
}

function GlobalSearch({
  admin,
  autoFocus,
  onNavigate,
}: {
  admin: boolean;
  autoFocus?: boolean;
  onNavigate?: () => void;
}) {
  const { t, lang } = useAdminLang();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const results = useGlobalSearch(q);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const show = open && q.trim().length >= 2;
  const data = results.data;
  const hasAny =
    !!data &&
    ((data.bookings ?? []).length > 0 ||
      (data.users ?? []).length > 0 ||
      (data.rooms ?? []).length > 0);

  return (
    <div
      ref={wrapRef}
      className="relative w-full md:w-40 lg:w-80"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-500/60" />
      <input
        ref={inputRef}
        type="search"
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          setActive(true);
          setOpen(true);
        }}
        onBlur={() => setActive(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setQ("");
            setOpen(false);
            inputRef.current?.blur();
          }
        }}
        placeholder={t("Search bookings, guests, rooms…")}
        aria-label={t("Global search")}
        className={`h-9 w-full rounded-xl border border-forest-950/10 bg-white pr-9 pl-9 text-xs text-forest-950 outline-none transition-colors placeholder:text-ink-500/60 focus:border-forest-700 ${
          active ? "ring-2 ring-forest-700/10" : ""
        }`}
      />
      <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-forest-950/10 bg-sand-50 px-1.5 py-0.5 text-[0.6rem] font-semibold text-ink-500 lg:block">
        /
      </kbd>

      {show && (
        <div className="absolute top-full right-0 left-0 z-50 mt-1.5 max-h-96 w-full min-w-72 overflow-y-auto rounded-xl border border-forest-950/10 bg-white p-2 shadow-xl">
          {results.isLoading ? (
            <p className="px-3 py-4 text-center text-xs text-ink-500">
              {t("Searching…")}
            </p>
          ) : results.error ? (
            <p className="px-3 py-4 text-center text-xs text-red-600">
              {t("Search failed. Try again.")}
            </p>
          ) : !hasAny ? (
            <p className="px-3 py-4 text-center text-xs text-ink-500">
              {lang === "bn"
                ? `“${q.trim()}” খুঁজে পাওয়া যায়নি।`
                : `No matches for “${q.trim()}”.`}
            </p>
          ) : (
            <div className="space-y-2.5">
              {data && (data.bookings ?? []).length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[0.6rem] font-bold tracking-wider text-ink-500 uppercase">
                    {t("Bookings")}
                  </p>
                  {(data.bookings ?? []).slice(0, 5).map((b) => (
                    <Link
                      key={b.id}
                      href="/admin/bookings"
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-xs hover:bg-sand-50"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-forest-950">
                          {b.user_name || b.phone}
                        </span>
                        <span className="block truncate text-[0.65rem] text-ink-500">
                          {b.booking_reference} · Room {b.room_number || "?"} ·{" "}
                          {b.check_in?.slice(0, 10)}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full bg-sand-100 px-2 py-0.5 text-[0.62rem] font-semibold text-ink-700">
                        {b.status}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
              {admin && data && (data.users ?? []).length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[0.6rem] font-bold tracking-wider text-ink-500 uppercase">
                    {t("Users")}
                  </p>
                  {(data.users ?? []).slice(0, 5).map((u) => (
                    <Link
                      key={u.id}
                      href="/admin/users"
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-xs hover:bg-sand-50"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-forest-950">
                          {u.user_name}
                        </span>
                        <span className="block truncate text-[0.65rem] text-ink-500">
                          {u.email} · {u.phone}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full bg-sand-100 px-2 py-0.5 text-[0.62rem] font-semibold text-ink-700 capitalize">
                        {u.role}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
              {data && (data.rooms ?? []).length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[0.6rem] font-bold tracking-wider text-ink-500 uppercase">
                    {t("Rooms")}
                  </p>
                  {(data.rooms ?? []).slice(0, 5).map((r) => (
                    <Link
                      key={r.id}
                      href="/admin/rooms"
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-xs hover:bg-sand-50"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-forest-950">
                          Room {r.number}
                        </span>
                        <span className="block truncate text-[0.65rem] text-ink-500">
                          {r.type}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full bg-sand-100 px-2 py-0.5 text-[0.62rem] font-semibold text-ink-700">
                        {r.status}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-forest-950/6 motion-reduce:animate-none ${className}`}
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
  const { t } = useAdminLang();
  if (loading)
    return (
      <div role="status" aria-live="polite" className="space-y-4">
        <span className="sr-only">{t("Loading…")}</span>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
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
        className="admin-surface mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-10 text-center"
      >
        <span className="grid size-12 place-items-center rounded-full bg-red-50 text-red-600">
          <AlertCircle className="size-5" />
        </span>
        <div className="space-y-1">
          <p className="font-semibold text-forest-950">
            {t("Could not load this page")}
          </p>
          <p className="text-sm text-ink-500">
            {t("Check your connection and try again.")}
          </p>
        </div>
        <Button
          type="button"
          onClick={onRetry ?? (() => window.location.reload())}
          className="mt-1"
        >
          <RefreshCw className="size-4" />
          {t("Try again")}
        </Button>
      </div>
    );

  if (empty)
    return (
      <div className="admin-surface mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
          <Inbox className="size-5" />
        </span>
        <div className="space-y-1">
          <p className="font-semibold text-forest-950">{t("Nothing here yet")}</p>
          <p className="text-sm text-ink-500">
            {t("New records will appear here as they are added.")}
          </p>
        </div>
      </div>
    );

  return <>{children}</>;
}
