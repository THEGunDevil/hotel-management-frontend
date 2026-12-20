"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  BedDouble,
  CalendarCheck,
  PieChart,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { PageState } from "@/components/Shell";
import { BarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { LineChart } from "@/components/charts/LineChart";
import {
  bdt,
  dueOf,
  getBookings,
  getPayments,
  getRooms,
  today,
} from "@/lib/api";

function Panel({
  title,
  description,
  icon: Icon,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  icon: React.ElementType;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`admin-surface overflow-hidden ${className}`}>
      <div className="flex items-start gap-3 border-b border-forest-950/8 px-5 py-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
          <Icon className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-forest-950">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-ink-500">{description}</p>
          )}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default function Reports() {
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const b = bookings.data ?? [];
  const p = payments.data ?? [];
  const r = rooms.data ?? [];

  const t = today();
  const days = Array.from({ length: 7 }, (_, i) =>
    new Date(+new Date(t) - i * 864e5).toISOString().slice(0, 10),
  ).reverse();

  const daily = days.map((d) => ({
    key: d,
    label: new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    }),
    value: p
      .filter((x) => String(x.date).slice(0, 10) === d)
      .reduce((s, x) => s + x.amount, 0),
  }));

  const months = [...new Set(p.map((x) => String(x.date).slice(0, 7)))]
    .filter(Boolean)
    .sort()
    .reverse();

  const monthly = months.map((m) => ({
    key: m,
    label: new Date(`${m}-01T00:00:00`).toLocaleDateString("en-GB", {
      month: "short",
      year: "numeric",
    }),
    value: p
      .filter((x) => String(x.date).startsWith(m))
      .reduce((s, x) => s + x.amount, 0),
  }));

  const occupied = r.filter((x) => x.status === "Occupied").length;
  const rate = r.length ? Math.round((occupied / r.length) * 100) : 0;
  const statuses = [
    "Pending",
    "Confirmed",
    "Checked-in",
    "Completed",
    "Cancelled",
    "No-show",
  ];
  const statusColors: Record<string, string> = {
    Pending: "text-amber-500",
    Confirmed: "text-forest-600",
    "Checked-in": "text-sky-500",
    Completed: "text-emerald-500",
    Cancelled: "text-stone-400",
    "No-show": "text-clay-600",
  };
  const statusCounts = statuses.map((s) => ({
    label: s,
    value: b.filter((x) => x.status === s).length,
    colorClass: statusColors[s] ?? "text-forest-500",
  }));

  const collected = p.reduce((s, x) => s + x.amount, 0);
  const deposits = p
    .filter((x) => x.kind === "Deposit")
    .reduce((s, x) => s + x.amount, 0);
  const atHotel = p
    .filter((x) => x.kind === "Payment")
    .reduce((s, x) => s + x.amount, 0);
  const owed =
    b
      .filter((x) => x.status !== "Cancelled" && x.status !== "No-show")
      .reduce((s, x) => s + dueOf(x), 0) - collected;
  const methodColors: Record<string, string> = {
    Cash: "text-forest-600",
    Card: "text-sky-500",
    "Mobile Banking": "text-clay-600",
    bKash: "text-gold-400",
    Nagad: "text-amber-500",
    Bank: "text-emerald-500",
  };
  const methodTotals = new Map<string, number>();
  for (const x of p) {
    methodTotals.set(x.method, (methodTotals.get(x.method) ?? 0) + x.amount);
  }
  const methods = [...methodTotals.entries()]
    .map(([label, value]) => ({
      label,
      value,
      colorClass: methodColors[label] ?? "text-forest-500",
    }))
    .filter((m) => m.value > 0)
    .sort((a, b) => b.value - a.value);
  const occupancyData = [
    { label: "Occupied", value: occupied, colorClass: "text-forest-600" },
    {
      label: "Available",
      value: r.filter((x) => x.status === "Available").length,
      colorClass: "text-gold-400",
    },
    {
      label: "Cleaning",
      value: r.filter((x) => x.status === "Cleaning").length,
      colorClass: "text-sky-500",
    },
    {
      label: "Maintenance / out",
      value: r.filter(
        (x) => x.status === "Maintenance" || x.status === "Out of service",
      ).length,
      colorClass: "text-red-500",
    },
  ];

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Management"
        title="Reports"
        description="Revenue, occupancy and booking trends across the hotel."
      />

      <PageState
        loading={bookings.isLoading || payments.isLoading || rooms.isLoading}
        error={bookings.error || payments.error || rooms.error}
      >
        {/* Headline cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Money received",
              value: bdt(collected),
              icon: TrendingUp,
              tone: "bg-forest-50 text-forest-700",
            },
            {
              label: "Still to collect",
              value: bdt(Math.max(0, owed)),
              icon: Wallet,
              tone: "bg-amber-50 text-amber-700",
            },
            {
              label: "Occupancy now",
              value: `${rate}%`,
              icon: BedDouble,
              tone: "bg-sky-50 text-sky-700",
            },
            {
              label: "Total bookings",
              value: b.length,
              icon: CalendarCheck,
              tone: "bg-cream-100 text-clay-600",
            },
          ].map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="admin-surface flex items-center gap-4 p-4">
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}>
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
            </div>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <Panel
            title="Revenue: last 7 days"
            description="Payments received each day, newest on the right."
            icon={BarChart3}
          >
            <LineChart
              ariaLabel="Revenue for the last 7 days"
              data={daily.map((d) => ({ label: d.label, value: d.value }))}
              formatValue={bdt}
              emptyLabel="No payments have been recorded yet."
            />
          </Panel>

          <Panel
            title="Revenue by month"
            description="Total payments received in each month."
            icon={PieChart}
          >
            <BarChart
              ariaLabel="Revenue by month"
              data={monthly
                .slice(0, 6)
                .reverse()
                .map((m) => ({ label: m.label, value: m.value }))}
              formatValue={bdt}
              emptyLabel="No payments have been recorded yet."
            />
          </Panel>

          <Panel
            title="Occupancy right now"
            description="Based on rooms marked as Occupied."
            icon={BedDouble}
          >
            <DonutChart
              ariaLabel="Room occupancy"
              data={occupancyData}
              centerValue={`${rate}%`}
              centerLabel="occupied"
              formatValue={(n) => `${n} room${n === 1 ? "" : "s"}`}
              emptyLabel="No rooms have been added yet."
            />
          </Panel>

          <Panel
            title="Bookings by status"
            description="All reservations grouped by their current stage."
            icon={CalendarCheck}
          >
            <DonutChart
              ariaLabel="Bookings by status"
              data={statusCounts}
              centerValue={String(b.length)}
              centerLabel="bookings"
              formatValue={(n) => `${n} booking${n === 1 ? "" : "s"}`}
              emptyLabel="No bookings yet."
            />
          </Panel>

          <Panel
            title="Payment summary"
            description="Where the money came from and how it was paid."
            icon={Wallet}
            className="lg:col-span-2"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-ink-500">Money received</span>
                  <b className="text-forest-950">{bdt(collected)}</b>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-ink-500">Advance deposits</span>
                  <span className="font-semibold text-forest-950">
                    {bdt(deposits)}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-ink-500">Collected at hotel</span>
                  <span className="font-semibold text-forest-950">
                    {bdt(atHotel)}
                  </span>
                </div>
                <div className="flex justify-between gap-3 border-t border-forest-950/8 pt-3">
                  <span className="font-semibold text-forest-950">
                    Still to collect
                  </span>
                  <b className="text-amber-800">{bdt(Math.max(0, owed))}</b>
                </div>
              </div>

              <DonutChart
                ariaLabel="Payments by method"
                data={methods}
                formatValue={bdt}
                centerLabel="received"
                emptyLabel="No payments have been recorded yet."
              />
            </div>
          </Panel>
        </div>
      </PageState>
    </div>
  );
}
