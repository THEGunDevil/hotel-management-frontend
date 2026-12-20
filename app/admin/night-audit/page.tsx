"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  BedDouble,
  CalendarCheck,
  ClipboardCheck,
  Clock,
  Loader2,
  Play,
  Users,
  Wallet,
} from "lucide-react";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  useNightAudit,
  useNightAuditHistory,
  useRunNightAudit,
} from "@/lib/queries";
import { fetchCurrentUser } from "@/lib/authApi";
import { isAdmin } from "@/lib/permissions";
import { bdt, today } from "@/lib/api";
import { formatDateLabel } from "@/lib/helpers";
import { ApiError } from "@/lib/http";

const PAGE_SIZE = 10;

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ElementType;
}) {
  return (
    <div className="admin-surface flex items-start gap-3 p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[0.68rem] font-bold tracking-wider text-ink-500 uppercase">
          {label}
        </p>
        <p className="mt-0.5 text-lg font-extrabold text-forest-950">{value}</p>
        {hint && <p className="text-xs text-ink-500">{hint}</p>}
      </div>
    </div>
  );
}

export default function NightAuditPage() {
  const { data: me, isLoading: meLoading } = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const admin = isAdmin(me);

  const [date, setDate] = useState(() => today());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [page, setPage] = useState(1);

  const audit = useNightAudit(date, admin);
  const history = useNightAuditHistory(page, PAGE_SIZE);
  const run = useRunNightAudit();

  const notFound =
    audit.error instanceof ApiError && audit.error.status === 404;
  const summary = audit.data?.summary;
  const historyRows = history.data?.audits ?? [];
  const historyTotal = history.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(historyTotal / PAGE_SIZE));

  if (meLoading) {
    return (
      <div className="admin-page">
        <AdminPageHeader eyebrow="Management" title="Night audit" />
        <p className="py-8 text-center text-sm text-ink-500">Loading…</p>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="admin-page">
        <AdminPageHeader eyebrow="Management" title="Night audit" />
        <div className="admin-surface mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
            <ClipboardCheck className="size-5" />
          </span>
          <p className="font-semibold text-forest-950">Admins only</p>
          <p className="text-sm text-ink-500">
            Night audit is available to administrators only.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Management"
        title="Night audit"
        description="Close one business day. This marks confirmed bookings that never checked in as no-shows and stores the daily totals."
        actions={
          <Button
            type="button"
            onClick={() => {
              run.reset();
              setConfirmOpen(true);
            }}
            disabled={!!audit.data || audit.isLoading || run.isPending}
          >
            {run.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Play className="size-4" />
            )}
            {audit.data ? "Day already closed" : "Run night audit"}
          </Button>
        }
      />

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label
            htmlFor="audit-date"
            className="block text-xs font-semibold text-ink-500"
          >
            Business date
          </label>
          <input
            id="audit-date"
            type="date"
            value={date}
            max={today()}
            onChange={(e) => {
              setDate(e.target.value);
              run.reset();
            }}
            className="h-9 rounded-lg border border-forest-950/10 bg-white px-3 text-sm text-forest-950 outline-none focus:border-forest-700"
          />
        </div>
        {audit.isFetching && (
          <span className="pb-2 text-xs text-ink-500">Checking…</span>
        )}
      </div>

      {run.isError && (
        <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          <AlertCircle className="size-4 shrink-0" />
          {(run.error as Error).message}
        </p>
      )}

      {audit.isLoading ? (
        <p className="py-8 text-center text-sm text-ink-500">Loading…</p>
      ) : audit.error && !notFound ? (
        <div className="admin-surface flex items-center gap-3 p-4 text-sm text-red-700">
          <AlertCircle className="size-4 shrink-0" />
          Could not load the night audit. Try again.
        </div>
      ) : notFound || !audit.data || !summary ? (
        <div className="admin-surface flex flex-col items-center gap-2 px-6 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
            <ClipboardCheck className="size-5" />
          </span>
          <p className="font-semibold text-forest-950">
            No audit for {formatDateLabel(date)}
          </p>
          <p className="max-w-md text-sm text-ink-500">
            Run the night audit to close this day and save its summary.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
            <span className="rounded-full bg-forest-50 px-2.5 py-1 text-[0.72rem] font-semibold text-forest-800">
              Closed
            </span>
            <span>
              Closed for {formatDateLabel(audit.data.business_date)} by{" "}
              {audit.data.run_by_name || "Admin"}
            </span>
            <span>·</span>
            <span>
              {new Date(audit.data.run_at).toLocaleString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Arrivals"
              value={`${summary.arrivals_actual} / ${summary.arrivals_scheduled}`}
              hint="Checked in vs scheduled"
              icon={CalendarCheck}
            />
            <StatCard
              label="Departures"
              value={`${summary.departures_actual} / ${summary.departures_scheduled}`}
              hint="Checked out vs scheduled"
              icon={Clock}
            />
            <StatCard
              label="No-shows"
              value={String(summary.no_shows)}
              hint="Marked by this audit"
              icon={Users}
            />
            <StatCard
              label="Occupancy"
              value={`${summary.occupancy_percent}%`}
              hint={`${summary.occupied_rooms} of ${summary.total_rooms} rooms`}
              icon={BedDouble}
            />
            <StatCard
              label="Revenue today"
              value={bdt(summary.revenue)}
              hint="Verified payments"
              icon={Wallet}
            />
            <StatCard
              label="Pending payments"
              value={String(summary.pending_payments)}
              hint="Waiting for review"
              icon={AlertCircle}
            />
            <StatCard
              label="In-house balance"
              value={bdt(summary.inhouse_balance)}
              hint="Still due from current guests"
              icon={Wallet}
            />
          </div>

          <section className="admin-surface overflow-hidden">
            <div className="border-b border-forest-950/8 px-5 py-4">
              <h2 className="text-sm font-bold text-forest-950">No-show bookings</h2>
              <p className="mt-0.5 text-xs text-ink-500">
                Confirmed bookings with this check-in date that were never checked in.
              </p>
            </div>
            {summary.no_show_bookings.length === 0 ? (
              <p className="px-5 py-6 text-center text-sm text-ink-500">
                No no-shows for this date.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-sand-50 text-xs text-ink-500 uppercase">
                    <tr>
                      <th className="px-5 py-2 font-semibold">Reference</th>
                      <th className="px-5 py-2 font-semibold">Guest</th>
                      <th className="px-5 py-2 font-semibold">Phone</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-950/8">
                    {summary.no_show_bookings.map((n) => (
                      <tr key={n.id}>
                        <td className="px-5 py-2.5 font-mono text-xs font-semibold text-forest-950">
                          {n.booking_reference}
                        </td>
                        <td className="px-5 py-2.5 text-forest-950">{n.user_name}</td>
                        <td className="px-5 py-2.5 text-ink-500">{n.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      <section className="admin-surface overflow-hidden">
        <div className="border-b border-forest-950/8 px-5 py-4">
          <h2 className="text-sm font-bold text-forest-950">Audit history</h2>
          <p className="mt-0.5 text-xs text-ink-500">
            Past night audits, newest first. Pick a row to open that date.
          </p>
        </div>
        {history.isLoading ? (
          <p className="px-5 py-6 text-center text-sm text-ink-500">Loading…</p>
        ) : history.error ? (
          <p className="px-5 py-6 text-center text-sm text-red-700">
            Could not load audit history.
          </p>
        ) : historyRows.length === 0 ? (
          <p className="px-5 py-6 text-center text-sm text-ink-500">
            No audits have been run yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-sand-50 text-xs text-ink-500 uppercase">
                <tr>
                  <th className="px-5 py-2 font-semibold">Business date</th>
                  <th className="px-5 py-2 font-semibold">Run by</th>
                  <th className="px-5 py-2 font-semibold">No-shows</th>
                  <th className="px-5 py-2 font-semibold">Revenue</th>
                  <th className="px-5 py-2 font-semibold">Run at</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-950/8">
                {historyRows.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => {
                      setDate(a.business_date);
                      run.reset();
                    }}
                    className={`cursor-pointer hover:bg-sand-50 ${
                      a.business_date === date ? "bg-sand-50" : ""
                    }`}
                  >
                    <td className="px-5 py-2.5 font-semibold text-forest-950">
                      {formatDateLabel(a.business_date)}
                    </td>
                    <td className="px-5 py-2.5 text-ink-500">
                      {a.run_by_name || "Admin"}
                    </td>
                    <td className="px-5 py-2.5 text-forest-950">{a.no_show_count}</td>
                    <td className="px-5 py-2.5 text-forest-950">
                      {bdt(a.summary?.revenue ?? 0)}
                    </td>
                    <td className="px-5 py-2.5 text-xs text-ink-500">
                      {new Date(a.run_at).toLocaleString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {historyTotal > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-forest-950/8 px-5 py-3 text-xs text-ink-500">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title={`Run night audit for ${formatDateLabel(date)}?`}
        message="Confirmed bookings with this check-in date will be marked as no-shows. This cannot be undone for the same date."
        confirmLabel="Run audit"
        cancelLabel="Cancel"
        loadingLabel="Running audit..."
        isLoading={run.isPending}
        onConfirm={() => {
          run.mutate(date, {
            onSuccess: () => setConfirmOpen(false),
          });
        }}
        onCancel={() => {
          if (!run.isPending) setConfirmOpen(false);
        }}
      />
    </div>
  );
}
