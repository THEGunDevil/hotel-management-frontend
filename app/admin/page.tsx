"use client";

import Link from "next/link";
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BedDouble,
  CalendarPlus,
  Clock,
  Globe,
  LogIn,
  LogOut,
  PieChart,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { PageState } from "@/components/Shell";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { BarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { ChartPanel } from "@/components/charts/ChartPanel";
import { StatusBadge } from "@/components/StatusBadge";
import { bdt } from "@/lib/api";
import { useActivities, useBookings, useDashboard } from "@/lib/queries";
import { useAdminLang } from "@/lib/adminI18n";

function iso(d: Date) {
  return d.toLocaleDateString("en-CA");
}

export default function Dashboard() {
  const dash = useDashboard();
  const bookings = useBookings();
  const activities = useActivities();
  const { t, lang } = useAdminLang();

  const [today, setToday] = useState("");
  const [heading, setHeading] = useState("");
  useEffect(() => {
    const now = new Date();
    setToday(iso(now));
    setHeading(
      new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now),
    );
  }, [lang]);

  const stats = dash.data;

  const view = useMemo(() => {
    const all = bookings.data ?? [];
    const arrivals = all.filter(
      (b) =>
        b.check_in.slice(0, 10) === today &&
        (b.status === "Pending" || b.status === "Confirmed"),
    );
    const departures = all.filter(
      (b) => b.check_out.slice(0, 10) === today && b.status === "Checked-in",
    );
    return { arrivals, departures };
  }, [bookings.data, today]);

  const refreshing = dash.isFetching || bookings.isFetching || activities.isFetching;
  function refetchAll() {
    dash.refetch();
    bookings.refetch();
    activities.refetch();
  }

  const rawChart = stats?.revenue_chart ?? [];
  const last7 = today
    ? Array.from({ length: 7 }, (_, i) => {
        const d = new Date(`${today}T00:00:00`);
        d.setDate(d.getDate() - (6 - i));
        return d.toLocaleDateString("en-CA");
      })
    : [];
  const chart = last7.map((day) => ({
    day,
    amount: rawChart.find((c) => c.day === day)?.amount ?? 0,
  }));

  const allBookings = bookings.data ?? [];
  const statusColors: Record<string, string> = {
    Pending: "text-amber-500",
    Confirmed: "text-forest-600",
    "Checked-in": "text-sky-500",
    Completed: "text-emerald-500",
    Cancelled: "text-stone-400",
    "No-show": "text-clay-600",
  };
  const statusChart = Object.keys(statusColors).map((status) => ({
    label: status,
    value: allBookings.filter((b) => b.status === status).length,
    colorClass: statusColors[status],
  }));
  const sourceColors: Record<string, string> = {
    Website: "text-forest-600",
    "Walk-in": "text-gold-400",
    Phone: "text-sky-500",
    WhatsApp: "text-clay-600",
  };
  const sourceChart = Object.keys(sourceColors).map((label) => ({
    label,
    value: allBookings.filter((b) => {
      const source = (b.source ?? "website").toLowerCase();
      if (label === "Walk-in") return source === "walk-in";
      return source === label.toLowerCase();
    }).length,
    colorClass: sourceColors[label],
  }));

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Overview"
        title="Today at the hotel"
        description={heading || t("Daily operations at a glance")}
        actions={
          <>
            <Link href="/admin/bookings/new" className="site-btn-primary h-10 px-4">
              <CalendarPlus className="size-4" />
              {t("New booking")}
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={refetchAll}
              disabled={refreshing}
              className="h-10"
            >
              <RefreshCw
                className={`size-4 ${refreshing ? "animate-spin motion-reduce:animate-none" : ""}`}
              />
              {t("Refresh")}
            </Button>
          </>
        }
      />

      <PageState
        loading={!today || dash.isLoading || bookings.isLoading}
        error={dash.error || bookings.error}
        onRetry={refetchAll}
      >
        {stats && (
          <>
            {/* Headline */}
            <div className="grid gap-4 lg:grid-cols-3">
              <section className="site-grain relative overflow-hidden rounded-2xl bg-forest-950 p-6 text-cream-50 shadow-md">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full bg-gold-400/12 blur-2xl"
                />
                <div className="relative space-y-4">
                  <p className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-gold-300 uppercase">
                    <BedDouble className="size-4" />
                    {t("Occupancy tonight")}
                  </p>
                  <p className="font-display text-5xl font-semibold tracking-tight text-white">
                    {stats.occupancy_percent}%
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Occupancy"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={stats.occupancy_percent}
                    className="h-2 overflow-hidden rounded-full bg-white/12"
                  >
                    <div
                      className="h-full rounded-full bg-gold-400 transition-[width] duration-500"
                      style={{ width: `${stats.occupancy_percent}%` }}
                    />
                  </div>
                  <p className="text-sm text-cream-100/70">
                    {lang === "bn" ? (
                      <>
                        {stats.total_rooms}টির মধ্যে{" "}
                        <b className="font-semibold text-white">
                          {stats.occupied_rooms}
                        </b>{" "}
                        টি রুম দখলে ·{" "}
                        <b className="font-semibold text-white">
                          {Math.max(0, stats.total_rooms - stats.occupied_rooms)}
                        </b>{" "}
                        টি খালি
                      </>
                    ) : (
                      <>
                        <b className="font-semibold text-white">
                          {stats.occupied_rooms}
                        </b>{" "}
                        of {stats.total_rooms} rooms occupied ·{" "}
                        <b className="font-semibold text-white">
                          {Math.max(0, stats.total_rooms - stats.occupied_rooms)}
                        </b>{" "}
                        free
                      </>
                    )}
                  </p>
                </div>
              </section>

              <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
                {[
                  {
                    label: t("Arriving today"),
                    value: stats.arrivals_today,
                    icon: LogIn,
                    href: "/admin/check-in-out",
                  },
                  {
                    label: t("Leaving today"),
                    value: stats.departures_today,
                    icon: LogOut,
                    href: "/admin/check-in-out",
                  },
                  {
                    label: t("Revenue today"),
                    value: bdt(stats.revenue_today),
                    icon: TrendingUp,
                    href: "/admin/reports",
                  },
                ].map(({ label, value, icon: Icon, href }) => (
                  <Link
                    key={label}
                    href={href}
                    className="admin-surface group flex flex-col justify-between gap-5 p-5 transition-colors hover:border-forest-950/20"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-9 place-items-center rounded-lg bg-forest-50 text-forest-700 transition-colors group-hover:bg-forest-800 group-hover:text-gold-400">
                        <Icon className="size-4" />
                      </span>
                      <ArrowRight className="size-4 text-ink-500/30 transition-all group-hover:translate-x-0.5 group-hover:text-forest-700" />
                    </div>
                    <div>
                      <p className="font-display text-2xl font-semibold tracking-tight text-forest-950">
                        {value}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-ink-500">
                        {label}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Secondary stats */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: t("Pending requests"),
                  value: stats.pending_requests,
                  icon: Clock,
                  href: "/admin/bookings",
                },
                {
                  label: t("Payments to verify"),
                  value: stats.pending_payments,
                  icon: Wallet,
                  href: "/admin/payments",
                },
                {
                  label: t("Revenue · 7 days"),
                  value: bdt(stats.revenue_week),
                  icon: TrendingUp,
                  href: "/admin/reports",
                },
                {
                  label: t("Revenue · this month"),
                  value: bdt(stats.revenue_month),
                  icon: BarChart3,
                  href: "/admin/reports",
                },
              ].map(({ label, value, icon: Icon, href }) => (
                <Link
                  key={label}
                  href={href}
                  className="admin-surface flex items-center gap-4 p-4 transition-colors hover:border-forest-950/20"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-2xl font-semibold text-forest-950">
                      {value}
                    </p>
                    <p className="truncate text-xs font-semibold text-ink-500">
                      {label}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Revenue chart + lists */}
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="min-w-0 space-y-4 lg:col-span-2">
                <section className="admin-surface overflow-hidden">
                  <div className="flex items-center justify-between gap-3 border-b border-forest-950/8 px-5 py-4">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-forest-950">
                      <span className="grid size-8 place-items-center rounded-lg bg-forest-50 text-forest-700">
                        <BarChart3 className="size-4" />
                      </span>
                      {t("Revenue (last 7 days)")}
                    </h2>
                    <Link
                      href="/admin/reports"
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:text-forest-600"
                    >
                      {t("Reports")}
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                  <div className="px-5 py-4">
                    <BarChart
                      ariaLabel={t("Revenue (last 7 days)")}
                      data={chart.map((c) => ({
                        label: new Date(`${c.day}T00:00:00`).toLocaleDateString(
                          "en-GB",
                          { day: "numeric", month: "short" },
                        ),
                        value: c.amount,
                      }))}
                      formatValue={bdt}
                      emptyLabel={t("No verified payments in the last 7 days.")}
                    />
                  </div>
                </section>

                <StayList
                  title={t("Arriving today")}
                  icon={LogIn}
                  items={view.arrivals}
                  empty={t("No arrivals are expected today.")}
                  href="/admin/check-in-out"
                  hrefLabel={t("Check guests in")}
                />
                <StayList
                  title={t("Leaving today")}
                  icon={LogOut}
                  items={view.departures}
                  empty={t("No departures are due today.")}
                  href="/admin/check-in-out"
                  hrefLabel={t("Check guests out")}
                />
              </div>

              <div className="min-w-0 space-y-4">
                <RecentActivity
                  activities={activities.data ?? []}
                  loading={activities.isLoading}
                />
              </div>
            </div>

            {/* Data visualisation */}
            <div className="grid gap-4 lg:grid-cols-2">
              <ChartPanel
                title={t("Bookings by status")}
                description={t("Every reservation grouped by its current stage.")}
                icon={PieChart}
              >
                <DonutChart
                  ariaLabel={t("Bookings by status")}
                  data={statusChart}
                  centerValue={String(allBookings.length)}
                  centerLabel={t("bookings")}
                  formatValue={(n) =>
                    lang === "bn"
                      ? `${n}টি বুকিং`
                      : `${n} booking${n === 1 ? "" : "s"}`
                  }
                  emptyLabel={t("No bookings yet.")}
                />
              </ChartPanel>
              <ChartPanel
                title={t("Booking sources")}
                description={t("Where reservations come from.")}
                icon={Globe}
              >
                <DonutChart
                  ariaLabel={t("Booking sources")}
                  data={sourceChart}
                  centerValue={String(allBookings.length)}
                  centerLabel={t("bookings")}
                  formatValue={(n) =>
                    lang === "bn"
                      ? `${n}টি বুকিং`
                      : `${n} booking${n === 1 ? "" : "s"}`
                  }
                  emptyLabel={t("No bookings yet.")}
                />
              </ChartPanel>
            </div>
          </>
        )}
      </PageState>
    </div>
  );
}

type StayItem = {
  id: string;
  guest: string;
  room_id: string;
  status: string;
  check_in: string;
  check_out: string;
};

function StayList({
  title,
  icon: Icon,
  items,
  empty,
  href,
  hrefLabel,
}: {
  title: string;
  icon: React.ElementType;
  items: StayItem[];
  empty: string;
  href: string;
  hrefLabel: string;
}) {
  const { lang } = useAdminLang();
  return (
    <section className="admin-surface overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-forest-950/8 px-5 py-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-forest-950">
          <span className="grid size-8 place-items-center rounded-lg bg-forest-50 text-forest-700">
            <Icon className="size-4" />
          </span>
          {title}
          <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[0.68rem] font-bold text-ink-500">
            {items.length}
          </span>
        </h2>
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:text-forest-600"
        >
          {hrefLabel}
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-ink-500">{empty}</p>
      ) : (
        <ul className="divide-y divide-forest-950/6">
          {items.slice(0, 6).map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between gap-3 px-5 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream-100 text-xs font-bold text-forest-900">
                  {s.guest.trim().charAt(0).toUpperCase() || "G"}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-forest-950">
                    {s.guest}
                  </p>
                  <p className="truncate text-xs text-ink-500">
                    {s.check_in.slice(0, 10)} → {s.check_out.slice(0, 10)}
                  </p>
                </div>
              </div>
              <StatusBadge status={s.status} />
            </li>
          ))}
        </ul>
      )}
      {items.length > 6 && (
        <p className="border-t border-forest-950/6 px-5 py-2.5 text-xs text-ink-500">
          {lang === "bn"
            ? `আরও ${items.length - 6}টি`
            : `and ${items.length - 6} more`}
        </p>
      )}
    </section>
  );
}
