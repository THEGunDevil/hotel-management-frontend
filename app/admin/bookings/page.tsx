"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Calendar,
  ChevronRight,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Users,
  Wallet,
  X,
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageState } from "@/components/Shell";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { Pagination } from "@/components/Pagination";
import { StatusBadge } from "@/components/StatusBadge";
import { NewBookingDialog } from "@/components/admin/NewBookingDialog";
import { Invoice } from "@/components/Invoice";
import { CheckoutDialog } from "@/components/checkin/CheckoutDialog";
import {
  Booking,
  BookingStatus,
  bdt,
  calculateDepositAmount,
  depositOf,
  isCountedPayment,
  nights,
  nightsText,
} from "@/lib/api";
import { formatDateLabel } from "@/lib/helpers";
import { useAdminLang } from "@/lib/adminI18n";
import {
  useBookings,
  useCancelBooking,
  useCheckInBooking,
  useConfirmBooking,
  usePayments,
  useRooms,
  useSettings,
} from "@/lib/queries";

const statuses: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Checked-in",
  "Completed",
  "Cancelled",
  "No-show",
];

export default function Bookings() {
  const bookings = useBookings();
  const rooms = useRooms();
  const payments = usePayments();
  const settings = useSettings();
  const depositPercent = settings.data?.deposit_percent ?? 30;

  const confirm = useConfirmBooking();
  const checkIn = useCheckInBooking();
  const cancelBookingMutation = useCancelBooking();
  const { t, lang } = useAdminLang();

  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [cancel, setCancel] = useState<Booking | null>(null);
  const [detail, setDetail] = useState<Booking | null>(null);
  const [out, setOut] = useState<Booking | null>(null);
  const [invoice, setInvoice] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const num = (id: string) =>
    rooms.data?.find((r) => r.id === id)?.number ?? "?";
  const roomFor = (id: string) => rooms.data?.find((r) => r.id === id);
  const paidFor = (id: string) =>
    (payments.data ?? [])
      .filter((p) => p.booking_id === id && isCountedPayment(p))
      .reduce((s, p) => s + p.amount, 0);
  const balanceFor = (b: Booking) => b.total + (b.extra ?? 0) - paidFor(b.id);

  const all = bookings.data ?? [];
  const rows = all.filter(
    (b) =>
      (filter === "all" || b.status === filter) &&
      `${b.guest} ${b.phone} ${num(b.room_id)} ${b.booking_reference ?? ""}`
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const PAGE_SIZE = 10;
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pagedRows = rows.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const pendingCount = all.filter((b) => b.status === "Pending").length;
  const inHouseCount = all.filter((b) => b.status === "Checked-in").length;
  const outstanding = all
    .filter((b) => b.status !== "Cancelled" && b.status !== "No-show")
    .reduce((sum, b) => sum + Math.max(0, balanceFor(b)), 0);

  const paymentLine = (b: Booking) => {
    const balance = balanceFor(b);
    if (balance <= 0) return "Paid in full";
    if (b.payment_plan === "Advance deposit") {
      const deposit = depositOf(payments.data ?? [], b.id);
      const shown =
        deposit > 0
          ? deposit
          : calculateDepositAmount(b.total, depositPercent);
      const label = deposit > 0 ? "deposit" : "expected deposit";
      return `${bdt(shown)} ${label} · ${bdt(balance)} balance`;
    }
    return `No deposit · ${bdt(balance)} due at hotel`;
  };

  const doConfirm = (b: Booking) =>
    confirm.mutate(b.id, {
      onSuccess: () => toast.success(`Booking for ${b.guest} confirmed`),
      onError: (e: Error) =>
        toast.error(e.message || "Failed to confirm booking"),
    });

  const doCheckIn = (b: Booking) =>
    checkIn.mutate(b.id, {
      onSuccess: () => {
        toast.success(`${b.guest} checked in. Room is now occupied.`);
        setDetail(null);
      },
      onError: (e: Error) =>
        toast.error(e.message || "Failed to check in guest"),
    });

  const doCancel = () => {
    if (!cancel) return;
    cancelBookingMutation.mutate(cancel.id, {
      onSuccess: () => {
        toast.success(`Booking for ${cancel.guest} cancelled`);
        setCancel(null);
        setDetail(null);
      },
      onError: (e: Error) =>
        toast.error(e.message || "Failed to cancel booking"),
    });
  };

  /** Only the actions that are valid for the current status. */
  const rowActions = (b: Booking) => {
    const busy =
      confirm.isPending ||
      checkIn.isPending ||
      cancelBookingMutation.isPending;
    return (
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {b.status === "Pending" && (
          <Button
            size="sm"
            className="h-8"
            disabled={busy}
            onClick={() => doConfirm(b)}
          >
            {t("Confirm")}
          </Button>
        )}
        {b.status === "Confirmed" && (
          <Button
            size="sm"
            className="h-8"
            disabled={busy}
            onClick={() => doCheckIn(b)}
          >
            {t("Check in")}
          </Button>
        )}
        {b.status === "Checked-in" && (
          <Button
            size="sm"
            className="h-8"
            disabled={busy}
            onClick={() => setOut(b)}
          >
            {t("Check out")}
          </Button>
        )}
        {(b.status === "Pending" || b.status === "Confirmed") && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 border-red-200 text-red-700 hover:bg-red-50"
            disabled={busy}
            onClick={() => setCancel(b)}
          >
            {t("Cancel")}
          </Button>
        )}
      </div>
    );
  };

  const filterOptions = (
    <Select
      value={filter}
      onValueChange={(v) => {
        setFilter(v ?? "all");
        setPage(1);
      }}
    >
      <SelectTrigger className="h-10 w-full sm:w-44" aria-label={t("Filter by status")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t("All statuses")}</SelectItem>
        {statuses.map((s) => (
          <SelectItem key={s} value={s}>
            {t(s)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Front desk"
        title="Bookings"
        description="Review requests, confirm stays and update status as guests arrive and leave."
        actions={
          <Button onClick={() => setOpen(true)} className="h-10">
            <Plus className="size-4" />
            {t("New booking")}
          </Button>
        }
      />

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: t("Total bookings"),
            value: all.length,
            icon: Calendar,
            tone: "bg-forest-50 text-forest-700",
          },
          {
            label: t("Awaiting confirmation"),
            value: pendingCount,
            icon: ShieldCheck,
            tone: "bg-amber-50 text-amber-700",
          },
          {
            label: t("Staying now"),
            value: inHouseCount,
            icon: Users,
            tone: "bg-sky-50 text-sky-700",
          },
          {
            label: t("Outstanding balance"),
            value: bdt(outstanding),
            icon: Wallet,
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

      {/* Search & filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
          <Input
            className="h-10 pl-10"
            placeholder={t("Search by guest, phone, room or reference")}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            aria-label={t("Search bookings")}
          />
        </div>
        {filterOptions}
      </div>

      <PageState
        loading={bookings.isLoading || payments.isLoading || rooms.isLoading}
        error={bookings.error || payments.error}
      >
        {rows.length === 0 ? (
          <div className="admin-surface flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
              <Search className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="font-semibold text-forest-950">
                {all.length === 0
                  ? t("No bookings yet")
                  : t("No bookings match your search")}
              </p>
              <p className="text-sm text-ink-500">
                {all.length === 0
                  ? t("Create the first booking to get started.")
                  : t("Try another name, phone number, or reset the status filter.")}
              </p>
            </div>
            {(q || filter !== "all") && (
              <Button
                variant="outline"
                onClick={() => {
                  setQ("");
                  setFilter("all");
                  setPage(1);
                }}
              >
                <X className="size-4" />
                {t("Clear filters")}
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="admin-surface hidden overflow-hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Stay</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagedRows.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream-100 text-xs font-bold text-forest-900">
                            {b.guest.trim().charAt(0).toUpperCase() || "G"}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-forest-950">
                              {b.guest}
                            </p>
                            <p className="flex items-center gap-1 text-xs text-ink-500">
                              <Phone className="size-3" />
                              {b.phone}
                              {b.phone_verified && (
                                <span
                                  title="Phone verified"
                                  className="ml-1 inline-flex items-center gap-0.5 text-forest-700"
                                >
                                  <ShieldCheck className="size-3" />
                                  Verified
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-semibold text-forest-950">
                          Room {num(b.room_id)}
                        </p>
                        <p className="text-xs text-ink-500">
                          {roomFor(b.room_id)?.type ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-forest-950">
                          {formatDateLabel(b.check_in)}
                        </p>
                        <p className="text-xs text-ink-500">
                          to {formatDateLabel(b.check_out)} ·{" "}
                          {nightsText(Math.max(1, nights(b.check_in, b.check_out)))}
                        </p>
                      </TableCell>
                      <TableCell className="font-semibold">
                        {bdt(b.total + (b.extra ?? 0))}
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-semibold text-forest-950">
                          {b.payment_plan}
                        </p>
                        <p className="text-xs text-ink-500">
                          {paymentLine(b)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={b.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        {rowActions(b)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`View booking for ${b.guest}`}
                          onClick={() => setDetail(b)}
                        >
                          <ChevronRight className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
              {pagedRows.map((b) => {
                const balance = balanceFor(b);
                return (
                  <article key={b.id} className="admin-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-forest-950">
                          {b.guest}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
                          <Phone className="size-3" />
                          {b.phone}
                        </p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-sand-50/80 p-3 text-xs">
                      <div>
                        <p className="text-ink-500">{t("Room")}</p>
                        <p className="font-semibold text-forest-950">
                          {num(b.room_id)} · {roomFor(b.room_id)?.type ?? "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-500">{t("Total")}</p>
                        <p className="font-semibold text-forest-950">
                          {bdt(b.total + (b.extra ?? 0))}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-500">{t("Check-in")}</p>
                        <p className="font-semibold text-forest-950">
                          {formatDateLabel(b.check_in)}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-500">{t("Check-out")}</p>
                        <p className="font-semibold text-forest-950">
                          {formatDateLabel(b.check_out)}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-ink-500">
                      {b.payment_plan} ·{" "}
                      {balance <= 0
                        ? t("Paid in full")
                        : lang === "bn"
                          ? `${bdt(balance)} বকেয়া`
                          : `${bdt(balance)} due`}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      {rowActions(b)}
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8"
                        onClick={() => setDetail(b)}
                      >
                        {t("Details")}
                      </Button>
                    </div>
                  </article>
                );
              })}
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
      </PageState>

      {open && <NewBookingDialog onClose={() => setOpen(false)} />}

      {/* Booking detail dialog */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="sm:max-w-lg">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle>{t("Booking details")}</DialogTitle>
              </DialogHeader>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-cream-50 p-4">
                <div className="min-w-0">
                  <p className="font-display text-xl font-semibold text-forest-950">
                    {detail.guest}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3" />
                      {detail.phone}
                    </span>
                    {detail.booking_reference && (
                      <span className="font-mono">
                        {detail.booking_reference}
                      </span>
                    )}
                  </p>
                </div>
                <StatusBadge status={detail.status} />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                {[
                  [
                    "Room",
                    `Room ${num(detail.room_id)} · ${
                      roomFor(detail.room_id)?.type ?? "Room"
                    }`,
                  ],
                  [
                    "Stay",
                    `${nightsText(Math.max(1, nights(detail.check_in, detail.check_out)))}`,
                  ],
                  ["Check-in", formatDateLabel(detail.check_in)],
                  ["Check-out", formatDateLabel(detail.check_out)],
                  ["Payment plan", detail.payment_plan],
                  ["Phone status", detail.phone_verified ? "Verified" : "Not verified"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[0.68rem] font-bold tracking-[0.14em] text-ink-500 uppercase">
                      {label}
                    </p>
                    <p className="mt-0.5 font-semibold text-forest-950">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 rounded-xl border border-forest-950/8 p-4 text-sm">
                <div className="flex justify-between text-ink-700">
                  <span>Room total</span>
                  <span>{bdt(detail.total)}</span>
                </div>
                {!!detail.extra && (
                  <div className="flex justify-between text-ink-700">
                    <span>
                      Extra{detail.extra_note ? ` (${detail.extra_note})` : ""}
                    </span>
                    <span>{bdt(detail.extra)}</span>
                  </div>
                )}
                <div className="flex justify-between text-ink-700">
                  <span>Paid so far</span>
                  <span className="text-forest-700">
                    {bdt(paidFor(detail.id))}
                  </span>
                </div>
                <div className="flex justify-between border-t border-forest-950/8 pt-2 font-bold text-forest-950">
                  <span>Balance</span>
                  <span>{bdt(Math.max(0, balanceFor(detail)))}</span>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                {rowActions(detail)}
                <Button onClick={() => setDetail(null)}>Close</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {out && (
        <CheckoutDialog
          booking={out}
          roomNo={num(out.room_id)}
          onClose={() => setOut(null)}
          onDone={(id) => {
            setOut(null);
            setDetail(null);
            setInvoice(id);
          }}
        />
      )}
      {invoice && (
        <Invoice bookingId={invoice} onClose={() => setInvoice(null)} />
      )}

      <AlertDialog open={!!cancel} onOpenChange={(o) => !o && setCancel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Cancel booking for {cancel?.guest}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              The room becomes available for those dates again. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep booking</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700"
              disabled={cancelBookingMutation.isPending}
              onClick={doCancel}
            >
              {cancelBookingMutation.isPending ? "Cancelling…" : "Cancel booking"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
