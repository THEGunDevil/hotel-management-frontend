"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BedDouble,
  CalendarCheck,
  Clock,
  LogIn,
  LogOut,
  Phone,
  Plus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { PageState } from "@/components/Shell";
import { StatusBadge } from "@/components/StatusBadge";
import { Invoice } from "@/components/Invoice";
import { Booking, bdt, isCountedPayment, today } from "@/lib/api";
import { formatDateLabel } from "@/lib/helpers";
import { CheckoutDialog } from "@/components/checkin/CheckoutDialog";
import { WalkInDialog } from "@/components/checkin/WalkInDialog";
import { NewBookingDialog } from "@/components/admin/NewBookingDialog";
import {
  useBookings,
  useCheckInBooking,
  useConfirmBooking,
  usePayments,
  useRooms,
  useSiteSettings,
} from "@/lib/queries";
import { formatTime12 } from "@/lib/siteSettings";
import { useAdminLang } from "@/lib/adminI18n";

function StayCard({
  b,
  roomNo,
  roomStatus,
  label,
  actionLabel,
  onClick,
  busy,
  overdue,
}: {
  b: Booking;
  roomNo: string;
  roomStatus?: string;
  label: string;
  actionLabel: string;
  onClick: () => void;
  busy?: boolean;
  overdue?: boolean;
}) {
  const { t } = useAdminLang();
  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream-100 text-sm font-bold text-forest-900">
          {b.guest.trim().charAt(0).toUpperCase() || "G"}
        </span>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-forest-950">{b.guest}</p>
            <StatusBadge status={b.status} />
            {overdue && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[0.68rem] font-semibold text-red-700">
                <AlertTriangle className="size-3" />
                {t("Past check-out — extra charge applies")}
              </span>
            )}
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
            <span className="inline-flex items-center gap-1 font-semibold text-forest-800">
              <BedDouble className="size-3.5" />
              {t("Room")} {roomNo}
              {roomStatus ? ` · ${t(roomStatus)}` : ""}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarCheck className="size-3.5" />
              {formatDateLabel(b.check_in)} → {formatDateLabel(b.check_out)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Phone className="size-3" />
              {b.phone}
            </span>
          </p>
          <p className="text-xs leading-5 text-ink-500">{label}</p>
        </div>
      </div>
      <Button
        size="sm"
        className="h-9 shrink-0 self-start sm:self-center"
        disabled={busy}
        onClick={onClick}
      >
        {actionLabel}
      </Button>
    </li>
  );
}

export default function CheckInOutPage() {
  const site = useSiteSettings();
  const bookings = useBookings();
  const rooms = useRooms();
  const payments = usePayments();
  const confirm = useConfirmBooking();
  const checkIn = useCheckInBooking();
  const { t: tr, lang } = useAdminLang();

  const [out, setOut] = useState<Booking | null>(null);
  const [invoice, setInvoice] = useState<string | null>(null);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [newBookingOpen, setNewBookingOpen] = useState(false);

  const all = bookings.data ?? [];
  const t = today();
  // Pending requests need a confirmation first. Confirmed bookings can check in.
  const arriving = all.filter(
    (b) => ["Pending", "Confirmed"].includes(b.status) && b.check_in <= t,
  );
  const inHouse = all.filter((b) => b.status === "Checked-in");
  const overstaying = inHouse.filter((b) => b.check_out < t);

  const notifiedRef = useRef(false);
  useEffect(() => {
    if (!notifiedRef.current && overstaying.length > 0) {
      notifiedRef.current = true;
      toast.warning(
        `${overstaying.length} guest${
          overstaying.length === 1 ? "" : "s"
        } past check-out date. Add an extra charge at check-out.`,
      );
    }
  }, [overstaying.length]);
  const room = (id: string) => rooms.data?.find((r) => r.id === id);
  const roomNo = (id: string) => room(id)?.number ?? "?";

  const paidFor = (id: string) =>
    (payments.data ?? [])
      .filter((p) => p.booking_id === id && isCountedPayment(p))
      .reduce((s, p) => s + p.amount, 0);
  const depositPaidFor = (bookingId: string) =>
    (payments.data ?? [])
      .filter(
        (p) =>
          p.booking_id === bookingId &&
          p.kind === "Deposit" &&
          isCountedPayment(p),
      )
      .reduce((sum, p) => sum + p.amount, 0);

  const paymentNote = (b: Booking) => {
    const deposit = depositPaidFor(b.id);
    const paid = paidFor(b.id);
    const totalDue = b.total + (b.extra ?? 0);
    const balance = Math.max(0, totalDue - paid);

    if (b.payment_plan === "Advance deposit") {
      if (lang === "bn") {
        return `${bdt(deposit)} অগ্রিম পরিশোধিত · ${
          balance > 0 ? `${bdt(balance)} বকেয়া` : "সম্পূর্ণ পরিশোধিত"
        }`;
      }
      return `${bdt(deposit)} deposit paid · ${
        balance > 0 ? `${bdt(balance)} balance` : "paid in full"
      }`;
    }

    if (lang === "bn") {
      return balance > 0
        ? `হোটেলে পরিশোধ · ${bdt(balance)} বকেয়া`
        : "সম্পূর্ণ পরিশোধিত";
    }

    return balance > 0
      ? `Pay at hotel · ${bdt(balance)} balance`
      : "Paid in full";
  };

  const confirmBooking = (b: Booking) => {
    confirm.mutate(b.id, {
      onSuccess: () => toast.success("Booking confirmed. Ready for check-in."),
      onError: (e: Error) => toast.error(e.message || "Could not confirm the booking."),
    });
  };

  const checkInBooking = (b: Booking) => {
    checkIn.mutate(b.id, {
      onSuccess: () => toast.success("Guest checked in. Room is now occupied."),
      onError: (e: Error) => toast.error(e.message || "Could not check in the guest."),
    });
  };

  const awaitingBalance = arriving.reduce(
    (sum, b) => sum + Math.max(0, b.total + (b.extra ?? 0) - paidFor(b.id)),
    0,
  );

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Front desk"
        title="Check-in & check-out"
        description="Confirm requests, check guests in and settle departing stays. A room must be Available before check-in."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => setNewBookingOpen(true)}
              className="h-10"
            >
              <Plus className="size-4" />
              {tr("New booking")}
            </Button>
            <Button onClick={() => setWalkInOpen(true)} className="h-10">
              <Plus className="size-4" />
              {tr("Walk-in check-in")}
            </Button>
          </div>
        }
      />

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: tr("Waiting to check in"),
            value: arriving.length,
            icon: LogIn,
            tone: "bg-forest-50 text-forest-700",
          },
          {
            label: tr("Staying now"),
            value: inHouse.length,
            icon: Users,
            tone: "bg-sky-50 text-sky-700",
          },
          {
            label: tr("Balance on arrivals"),
            value: bdt(awaitingBalance),
            icon: Clock,
            tone: "bg-amber-50 text-amber-700",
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
        loading={bookings.isLoading || rooms.isLoading || payments.isLoading}
        error={bookings.error || rooms.error || payments.error}
      >
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Arriving */}
          <section className="admin-surface overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-forest-950/8 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-forest-50 text-forest-700">
                  <LogIn className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-forest-950">
                    {tr("Arrivals & pending")}
                  </h2>
                  <p className="text-xs text-ink-500">
                    {tr("Confirmed guests can check in from")}{" "}
                    {formatTime12(site.check_in_time)}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-bold text-ink-500">
                {arriving.length}
              </span>
            </div>
            {arriving.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                <span className="grid size-11 place-items-center rounded-full bg-sand-100 text-ink-500">
                  <BedDouble className="size-5" />
                </span>
                <p className="text-sm font-semibold text-forest-950">
                  {tr("No guests waiting to check in")}
                </p>
                <p className="text-xs text-ink-500">
                  {tr("New arrivals for today will appear here.")}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-forest-950/6">
                {arriving.map((b) => {
                  const isPending = b.status === "Pending";
                  const busy =
                    (isPending && confirm.isPending && confirm.variables === b.id) ||
                    (!isPending && checkIn.isPending && checkIn.variables === b.id);
                  return (
                    <StayCard
                      key={b.id}
                      b={b}
                      roomNo={roomNo(b.room_id)}
                      roomStatus={room(b.room_id)?.status}
                      label={paymentNote(b)}
                      actionLabel={
                        busy
                          ? isPending
                            ? tr("Confirming…")
                            : tr("Checking in…")
                          : isPending
                            ? tr("Confirm")
                            : tr("Check in")
                      }
                      onClick={() =>
                        isPending ? confirmBooking(b) : checkInBooking(b)
                      }
                      busy={busy}
                    />
                  );
                })}
              </ul>
            )}
          </section>

          {/* In house */}
          <section className="admin-surface overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-forest-950/8 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-sky-50 text-sky-700">
                  <Users className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-forest-950">
                    {tr("Staying now")}
                  </h2>
                  <p className="text-xs text-ink-500">
                    {tr("Check out by")} {formatTime12(site.check_out_time)}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-bold text-ink-500">
                {inHouse.length}
              </span>
            </div>
            {inHouse.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                <span className="grid size-11 place-items-center rounded-full bg-sand-100 text-ink-500">
                  <LogOut className="size-5" />
                </span>
                <p className="text-sm font-semibold text-forest-950">
                  {tr("No guests staying right now")}
                </p>
                <p className="text-xs text-ink-500">
                  {tr("Checked-in guests will appear here.")}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-forest-950/6">
                {inHouse.map((b) => (
                  <StayCard
                    key={b.id}
                    b={b}
                    roomNo={roomNo(b.room_id)}
                    label={paymentNote(b)}
                    actionLabel={tr("Check out")}
                    onClick={() => setOut(b)}
                    overdue={b.check_out < t}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>
      </PageState>

      {out && (
        <CheckoutDialog
          booking={out}
          roomNo={roomNo(out.room_id)}
          onClose={() => setOut(null)}
          onDone={(id) => {
            setOut(null);
            setInvoice(id);
          }}
        />
      )}
      {invoice && (
        <Invoice bookingId={invoice} onClose={() => setInvoice(null)} />
      )}
      {walkInOpen && <WalkInDialog onClose={() => setWalkInOpen(false)} />}
      {newBookingOpen && (
        <NewBookingDialog onClose={() => setNewBookingOpen(false)} />
      )}
    </div>
  );
}
