"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BarChart3,
  CheckCircle2,
  FileText,
  PieChart,
  Plus,
  Receipt,
  Search,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { Pagination } from "@/components/Pagination";
import { PageState } from "@/components/Shell";
import { StatusBadge } from "@/components/StatusBadge";
import { BarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { ChartPanel } from "@/components/charts/ChartPanel";
import { PaymentDialog } from "@/components/payments/PaymentDialog";
import { Invoice } from "@/components/Invoice";
import {
  Booking,
  bdt,
  dueOf,
  getBookings,
  getPayments,
  getRooms,
  isCountedPayment,
  payStatus,
  today,
} from "@/lib/api";
import { fetchCurrentUser } from "@/lib/authApi";
import { isAdmin } from "@/lib/permissions";
import { useVerifyPayment } from "@/lib/queries";
import { formatDateLabel } from "@/lib/helpers";

export default function Payments() {
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const [pay, setPay] = useState<{ b: Booking; balance: number } | null>(null);
  const [invoice, setInvoice] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [balanceFilter, setBalanceFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const me = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60_000,
    retry: false,
  });
  const canVerify = isAdmin(me.data);
  const verifyAction = useVerifyPayment(true);
  const rejectAction = useVerifyPayment(false);

  const pays = payments.data ?? [];
  const countedPays = pays.filter(isCountedPayment);
  const roomNo = (id: string) => rooms.data?.find((r) => r.id === id)?.number ?? "?";
  const guestOf = (id: string) =>
    bookings.data?.find((b) => b.id === id)?.guest ?? "Unknown guest";

  const allRows = (bookings.data ?? [])
    .filter((b) => b.status !== "Cancelled" && b.status !== "No-show")
    .map((b) => {
      const due = dueOf(b);
      const paid = countedPays
        .filter((p) => p.booking_id === b.id)
        .reduce((s, p) => s + p.amount, 0);
      return {
        b,
        due,
        paid,
        balance: due - paid,
        status: payStatus(due, paid),
      };
    });

  const rows = allRows.filter(({ b, status }) => {
    const matchesQuery = `${b.guest} ${b.phone} ${b.booking_reference ?? ""}`
      .toLowerCase()
      .includes(q.trim().toLowerCase());
    const matchesBalance =
      balanceFilter === "all" ||
      (balanceFilter === "due" && status !== "Paid") ||
      (balanceFilter === "paid" && status === "Paid");
    return matchesQuery && matchesBalance;
  });
  const PAGE_SIZE = 10;
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pagedRows = rows.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const depositPaidFor = (bookingId: string) =>
    countedPays
      .filter((p) => p.booking_id === bookingId && p.kind === "Deposit")
      .reduce((sum, p) => sum + p.amount, 0);

  const collected = countedPays.reduce((s, p) => s + p.amount, 0);
  const outstanding = allRows.reduce(
    (s, r) => s + Math.max(0, r.balance),
    0,
  );
  const paidCount = allRows.filter((r) => r.status === "Paid").length;

  const t = today();
  const last7 = Array.from({ length: 7 }, (_, i) =>
    new Date(+new Date(t) - i * 864e5).toISOString().slice(0, 10),
  ).reverse();
  const dailyCollected = last7.map((d) => ({
    label: new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    }),
    value: countedPays
      .filter((p) => String(p.date).slice(0, 10) === d)
      .reduce((s, p) => s + p.amount, 0),
  }));
  const methodColors: Record<string, string> = {
    Cash: "text-forest-600",
    Card: "text-sky-500",
    "Mobile Banking": "text-clay-600",
    bKash: "text-gold-400",
    Nagad: "text-amber-500",
    Bank: "text-emerald-500",
  };
  const methodTotals = new Map<string, number>();
  for (const p of countedPays) {
    methodTotals.set(p.method, (methodTotals.get(p.method) ?? 0) + p.amount);
  }
  const methodChart = [...methodTotals.entries()]
    .map(([label, value]) => ({
      label,
      value,
      colorClass: methodColors[label] ?? "text-forest-500",
    }))
    .filter((m) => m.value > 0)
    .sort((a, b) => b.value - a.value);
  const balanceChart = [
    { label: "Collected", value: collected, colorClass: "text-forest-600" },
    { label: "Outstanding", value: outstanding, colorClass: "text-amber-500" },
  ];

  const history = [...pays].sort((a, b) =>
    String(b.date).localeCompare(String(a.date)),
  );
  const historyPageCount = Math.max(1, Math.ceil(history.length / PAGE_SIZE));
  const currentHistoryPage = Math.min(historyPage, historyPageCount);
  const pagedHistory = history.slice(
    (currentHistoryPage - 1) * PAGE_SIZE,
    currentHistoryPage * PAGE_SIZE,
  );

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Guests & money"
        title="Payments"
        description="Record payments, track balances and print invoices for any stay."
      />

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total collected",
            value: bdt(collected),
            icon: TrendingUp,
            tone: "bg-forest-50 text-forest-700",
          },
          {
            label: "Outstanding balance",
            value: bdt(outstanding),
            icon: Wallet,
            tone: "bg-amber-50 text-amber-700",
          },
          {
            label: "Paid in full",
            value: `${paidCount} ${paidCount === 1 ? "stay" : "stays"}`,
            icon: CheckCircle2,
            tone: "bg-sky-50 text-sky-700",
          },
          {
            label: "Payments recorded",
            value: pays.length,
            icon: Receipt,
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

      <PageState
        loading={bookings.isLoading || payments.isLoading || rooms.isLoading}
        error={bookings.error || payments.error || rooms.error}
      >
        {/* Visual summaries */}
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartPanel
            title="Collections: last 7 days"
            description="Verified payments received each day."
            icon={BarChart3}
            className="lg:col-span-2"
          >
            <BarChart
              ariaLabel="Collections for the last 7 days"
              data={dailyCollected}
              formatValue={bdt}
              emptyLabel="No verified payments in the last 7 days."
            />
          </ChartPanel>
          <ChartPanel
            title="Paid vs outstanding"
            description="Money collected compared with what is still due."
            icon={PieChart}
          >
            <DonutChart
              ariaLabel="Paid versus outstanding balance"
              data={balanceChart}
              formatValue={bdt}
              centerLabel="total due"
              emptyLabel="No bookings to show yet."
            />
          </ChartPanel>
          <ChartPanel
            title="Collected by method"
            description="How guests have paid."
            icon={Wallet}
          >
            <DonutChart
              ariaLabel="Collected payments by method"
              data={methodChart}
              formatValue={bdt}
              centerLabel="collected"
              emptyLabel="No verified payments yet."
            />
          </ChartPanel>
        </div>

        {/* Bookings & balances */}
        <section className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-xl font-semibold text-forest-950">
                Bookings & balances
              </h2>
              <p className="text-sm text-ink-500">
                Every active reservation with what has been paid and what is
                still due.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
              <Input
                className="h-10 pl-10"
                placeholder="Search by guest, phone or reference"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                aria-label="Search bookings"
              />
            </div>
            <Select
              value={balanceFilter}
              onValueChange={(v) => {
                setBalanceFilter(v ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 sm:w-44" aria-label="Filter by balance">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All balances</SelectItem>
                <SelectItem value="due">Has balance due</SelectItem>
                <SelectItem value="paid">Paid in full</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {allRows.length === 0 ? (
            <div className="admin-surface flex flex-col items-center gap-2 px-6 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
                <Receipt className="size-5" />
              </span>
              <p className="font-semibold text-forest-950">
                No payments to track yet
              </p>
              <p className="text-sm text-ink-500">
                Active bookings and their balances will appear here.
              </p>
            </div>
          ) : rows.length === 0 ? (
            <div className="admin-surface flex flex-col items-center gap-3 px-6 py-10 text-center">
              <p className="text-sm font-semibold text-forest-950">
                No bookings match your filters
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setQ("");
                  setBalanceFilter("all");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="admin-surface hidden overflow-hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Paid</TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagedRows.map(({ b, due, paid, balance, status }) => (
                      <TableRow key={b.id}>
                        <TableCell>
                          <p className="font-semibold text-forest-950">
                            {b.guest}
                          </p>
                          <p className="text-xs text-ink-500">{b.phone}</p>
                        </TableCell>
                        <TableCell>Room {roomNo(b.room_id)}</TableCell>
                        <TableCell>
                          <p className="text-xs font-semibold text-forest-950">
                            {b.payment_plan}
                          </p>
                          {b.payment_plan === "Advance deposit" && (
                            <p className="text-xs text-ink-500">
                              {bdt(depositPaidFor(b.id))} deposit
                            </p>
                          )}
                        </TableCell>
                        <TableCell>{bdt(due)}</TableCell>
                        <TableCell className="text-forest-700">
                          {bdt(paid)}
                        </TableCell>
                        <TableCell
                          className={
                            balance > 0
                              ? "font-semibold text-amber-800"
                              : "text-ink-500"
                          }
                        >
                          {bdt(Math.max(0, balance))}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={status} />
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          {balance > 0 && (
                            <Button
                              size="sm"
                              className="mr-1 h-8"
                              onClick={() => setPay({ b, balance })}
                            >
                              <Plus className="size-3.5" />
                              Payment
                            </Button>
                          )}
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Invoice for ${b.guest}`}
                            title="View invoice"
                            onClick={() => setInvoice(b.id)}
                          >
                            <FileText className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile / tablet cards */}
              <div className="grid gap-3 lg:hidden">
                {pagedRows.map(({ b, due, paid, balance, status }) => (
                  <article key={b.id} className="admin-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-forest-950">
                          {b.guest}
                        </p>
                        <p className="text-xs text-ink-500">
                          Room {roomNo(b.room_id)} · {b.phone}
                        </p>
                      </div>
                      <StatusBadge status={status} />
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-sand-50/80 p-3 text-xs">
                      <div>
                        <p className="text-ink-500">Total</p>
                        <p className="mt-0.5 font-semibold text-forest-950">
                          {bdt(due)}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-500">Paid</p>
                        <p className="mt-0.5 font-semibold text-forest-700">
                          {bdt(paid)}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-500">Balance</p>
                        <p className="mt-0.5 font-semibold text-amber-800">
                          {bdt(Math.max(0, balance))}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      {balance > 0 && (
                        <Button
                          size="sm"
                          className="h-9 flex-1"
                          onClick={() => setPay({ b, balance })}
                        >
                          <Plus className="size-3.5" />
                          Record payment
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-9 flex-1"
                        onClick={() => setInvoice(b.id)}
                      >
                        <FileText className="size-3.5" />
                        Invoice
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
              <Pagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={rows.length}
                itemLabel="bookings"
                onPageChange={setPage}
              />
            </>
          )}
        </section>

        {/* Payment history */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-forest-950">
              Payment history
            </h2>
            <p className="text-sm text-ink-500">
              Every payment and advance deposit recorded at the desk.
            </p>
          </div>

          {history.length === 0 ? (
            <div className="admin-surface flex flex-col items-center gap-2 px-6 py-10 text-center">
              <span className="grid size-11 place-items-center rounded-full bg-sand-100 text-ink-500">
                <Receipt className="size-5" />
              </span>
              <p className="text-sm font-semibold text-forest-950">
                No payments recorded yet
              </p>
              <p className="text-xs text-ink-500">
                Payments you record will be listed here.
              </p>
            </div>
          ) : (
            <div className="admin-surface overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Guest</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>TrxID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    {canVerify && <TableHead className="text-right">Action</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagedHistory.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="text-ink-500">
                        {formatDateLabel(p.date)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {guestOf(p.booking_id)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${
                            p.kind === "Deposit"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-forest-50 text-forest-800"
                          }`}
                        >
                          {p.kind}
                        </span>
                      </TableCell>
                      <TableCell className="text-ink-500">{p.method}</TableCell>
                      <TableCell className="font-mono text-xs text-ink-500">
                        {p.trx_id || "—"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={p.status || "Verified"} />
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {bdt(p.amount)}
                      </TableCell>
                      {canVerify && (
                        <TableCell className="text-right">
                          {p.status === "Pending" && (
                            <div className="flex justify-end gap-1.5">
                              <Button
                                size="sm"
                                className="h-8"
                                disabled={verifyAction.isPending || rejectAction.isPending}
                                onClick={() =>
                                  verifyAction.mutate(p.id, {
                                    onSuccess: () => toast.success("Payment verified."),
                                    onError: (e) => toast.error(e.message),
                                  })
                                }
                              >
                                Verify
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 border-red-200 text-red-700"
                                disabled={verifyAction.isPending || rejectAction.isPending}
                                onClick={() =>
                                  rejectAction.mutate(p.id, {
                                    onSuccess: () => toast.success("Payment rejected."),
                                    onError: (e) => toast.error(e.message),
                                  })
                                }
                              >
                                Reject
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {history.length > 0 && (
            <Pagination
              page={currentHistoryPage}
              pageSize={PAGE_SIZE}
              total={history.length}
              itemLabel="payments"
              onPageChange={setHistoryPage}
            />
          )}
        </section>
      </PageState>

      {pay && (
        <PaymentDialog
          booking={pay.b}
          balance={pay.balance}
          onClose={() => setPay(null)}
        />
      )}
      {invoice && (
        <Invoice bookingId={invoice} onClose={() => setInvoice(null)} />
      )}
    </div>
  );
}
