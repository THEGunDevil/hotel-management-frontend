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
import { StatusBadge } from "@/components/StatusBadge";
import {
  bdt,
  dueOf,
  getBookings,
  getPayments,
  getRooms,
  today,
} from "@/lib/api";

function BarRow({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  const width = max ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[7rem_1fr_6rem]">
      <span className="truncate text-xs font-semibold text-ink-500">
        {label}
      </span>
      <div className="h-2.5 overflow-hidden rounded-full bg-sand-100">
        <div
          className="h-full rounded-full bg-forest-600 transition-[width] duration-500"
          style={{ width: `${width}%` }}
        />
      </div>
      <span className="text-right text-xs font-semibold text-forest-950">
        {bdt(value)}
      </span>
    </div>
  );
}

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
  ];
  const statusCounts = statuses.map((s) => ({
    status: s,
    count: b.filter((x) => x.status === s).length,
  }));
  const maxStatus = Math.max(1, ...statusCounts.map((s) => s.count));

  const collected = p.reduce((s, x) => s + x.amount, 0);
  const deposits = p
    .filter((x) => x.kind === "Deposit")
    .reduce((s, x) => s + x.amount, 0);
  const atHotel = p
    .filter((x) => x.kind === "Payment")
    .reduce((s, x) => s + x.amount, 0);
  const owed =
    b
      .filter((x) => x.status !== "Cancelled")
      .reduce((s, x) => s + dueOf(x), 0) - collected;
  const methods = ["Cash", "Card", "Mobile Banking"].map((m) => ({
    label: m,
    value: p
      .filter((x) => x.method === m)
      .reduce((s, x) => s + x.amount, 0),
  }));
  const maxMethod = Math.max(1, ...methods.map((m) => m.value));
  const maxDaily = Math.max(1, ...daily.map((x) => x.value));
  const maxMonthly = Math.max(1, ...monthly.map((x) => x.value));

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

        <div className="grid gap-5 lg:grid-cols-2">
          <Panel
            title="Revenue: last 7 days"
            description="Payments received each day, newest on the right."
            icon={BarChart3}
          >
            <div className="space-y-3.5">
              {daily.map((d) => (
                <BarRow
                  key={d.key}
                  label={d.label}
                  value={d.value}
                  max={maxDaily}
                />
              ))}
            </div>
          </Panel>

          <Panel
            title="Revenue by month"
            description="Total payments received in each month."
            icon={PieChart}
          >
            {monthly.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">
                No payments have been recorded yet.
              </p>
            ) : (
              <div className="space-y-3.5">
                {monthly.slice(0, 6).map((m) => (
                  <BarRow
                    key={m.key}
                    label={m.label}
                    value={m.value}
                    max={maxMonthly}
                  />
                ))}
              </div>
            )}
          </Panel>

          <Panel
            title="Occupancy right now"
            description="Based on rooms marked as Occupied."
            icon={BedDouble}
          >
            <div className="flex items-end gap-4">
              <p className="font-display text-5xl font-semibold tracking-tight text-forest-950">
                {rate}%
              </p>
              <p className="pb-2 text-sm text-ink-500">
                <b className="font-semibold text-forest-950">{occupied}</b> of{" "}
                {r.length} rooms are occupied.
              </p>
            </div>
            <div
              role="progressbar"
              aria-label="Occupancy"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={rate}
              className="mt-4 h-2.5 overflow-hidden rounded-full bg-sand-100"
            >
              <div
                className="h-full rounded-full bg-forest-600"
                style={{ width: `${rate}%` }}
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[
                ["Available", r.filter((x) => x.status === "Available").length],
                ["Occupied", occupied],
                ["Maintenance", r.filter((x) => x.status === "Maintenance").length],
              ].map(([label, count]) => (
                <div key={label} className="rounded-xl bg-sand-50/80 px-2 py-2.5">
                  <p className="font-display text-xl font-semibold text-forest-950">
                    {count}
                  </p>
                  <p className="text-[0.68rem] font-semibold text-ink-500">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="Bookings by status"
            description="All reservations grouped by their current stage."
            icon={CalendarCheck}
          >
            <div className="space-y-3.5">
              {statusCounts.map(({ status, count }) => (
                <div
                  key={status}
                  className="grid grid-cols-[8.5rem_1fr_2rem] items-center gap-3"
                >
                  <StatusBadge status={status} />
                  <div className="h-2.5 overflow-hidden rounded-full bg-sand-100">
                    <div
                      className="h-full rounded-full bg-forest-500/80"
                      style={{ width: `${Math.round((count / maxStatus) * 100)}%` }}
                    />
                  </div>
                  <span className="text-right text-sm font-bold text-forest-950">
                    {count}
                  </span>
                </div>
              ))}
            </div>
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

              <div className="space-y-3.5">
                {methods.map((m) => (
                  <div
                    key={m.label}
                    className="grid grid-cols-[7rem_1fr_6rem] items-center gap-3"
                  >
                    <span className="text-xs font-semibold text-ink-500">
                      {m.label}
                    </span>
                    <div className="h-2.5 overflow-hidden rounded-full bg-sand-100">
                      <div
                        className="h-full rounded-full bg-gold-400"
                        style={{
                          width: `${
                            m.value ? Math.max(2, Math.round((m.value / maxMethod) * 100)) : 0
                          }%`,
                        }}
                      />
                    </div>
                    <span className="text-right text-xs font-semibold text-forest-950">
                      {bdt(m.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </div>
      </PageState>
    </div>
  );
}
