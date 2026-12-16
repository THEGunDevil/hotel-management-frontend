"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageState } from "@/components/Shell";
import { Invoice } from "@/components/Invoice";
import {
  Booking,
  bdt,
  getBookings,
  getPayments,
  getRooms,
  setBookingStatus,
  today,
} from "@/lib/api";
import { CheckoutDialog } from "@/components/checkin/CheckoutDialog";

// One row for a guest, with one action button
function StayRow({
  b,
  roomNo,
  label,
  note,
  onClick,
}: {
  b: Booking;
  roomNo: string;
  label: string;
  note: string;
  onClick: () => void;
}) {
  return (
    <li className="flex items-center justify-between gap-3 py-3 text-sm">
      <span>
        <b>{b.guest}</b> · Room {roomNo}
        <br />
        <span className="text-stone-500">
          {b.check_in} to {b.check_out} · {b.phone}
          <br />
          {note}
        </span>
      </span>
      <Button size="sm" onClick={onClick}>
        {label}
      </Button>
    </li>
  );
}

export default function check_in() {
  const qc = useQueryClient();
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });
  const [out, setOut] = useState<Booking | null>(null);
  const [invoice, setInvoice] = useState<string | null>(null);

  const all = bookings.data ?? [];
  const t = today();
  const arriving = all.filter(
    (b) => ["Pending", "Confirmed"].includes(b.status) && b.check_in <= t,
  );
  const inHouse = all.filter((b) => b.status === "Checked-in");
  const room = (id: string) => rooms.data?.find((r) => r.id === id);
  const roomNo = (id: string) => room(id)?.number ?? "?";
  const paidFor = (id: string) =>
    (payments.data ?? [])
      .filter((p) => p.booking_id === id)
      .reduce((s, p) => s + p.amount, 0);
  const depositPaidFor = (bookingId: string) =>
    (payments.data ?? []).filter((p) => p.booking_id === bookingId && p.kind === "Deposit")
      .reduce((sum, p) => sum + p.amount, 0);
  const paymentNote = (b: Booking) => {
    const deposit = depositPaidFor(b.id);
    const paid = paidFor(b.id);

    const totalDue = b.total + (b.extra ?? 0);
    const balance = Math.max(0, totalDue - paid);

    if (b.payment_plan === "Advance deposit") {
      return `${bdt(deposit)} deposit paid · ${
        balance > 0 ? `${bdt(balance)} balance` : "paid in full"
      }`;
    }

    return balance > 0
      ? `Pay at hotel · ${bdt(balance)} balance`
      : "Paid in full";
  };

  const check_in = useMutation({
    mutationFn: (id: string) => setBookingStatus(id, "Checked-in"),
    onSuccess: () => {
      ["bookings", "rooms", "activities"].forEach((k) =>
        qc.invalidateQueries({ queryKey: [k] }),
      );
      toast.success("Guest checked in");
    },
  });
  const trycheck_in = (b: Booking) => {
    const r = room(b.room_id);
    if (r?.status !== "Available")
      return toast.error(
        `Room ${r?.number} is ${r?.status.toLowerCase()}. It cannot be used yet.`,
      );
    check_in.mutate(b.id);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Check-in / Check-out</h1>
      <PageState
        loading={bookings.isLoading || rooms.isLoading || payments.isLoading}
        error={bookings.error || rooms.error || payments.error}
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Arriving today ({arriving.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {arriving.length === 0 ? (
                <p className="py-6 text-center text-sm text-stone-500">
                  No guests are waiting to check in.
                </p>
              ) : (
                <ul className="divide-y">
                  {arriving.map((b) => (
                    <StayRow
                      key={b.id}
                      b={b}
                      roomNo={roomNo(b.room_id)}
                      note={paymentNote(b)}
                      label="Check in"
                      onClick={() => trycheck_in(b)}
                    />
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Staying now ({inHouse.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {inHouse.length === 0 ? (
                <p className="py-6 text-center text-sm text-stone-500">
                  No guests are staying right now.
                </p>
              ) : (
                <ul className="divide-y">
                  {inHouse.map((b) => (
                    <StayRow
                      key={b.id}
                      b={b}
                      roomNo={roomNo(b.room_id)}
                      note={paymentNote(b)}
                      label="Check out"
                      onClick={() => setOut(b)}
                    />
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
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
    </div>
  );
}
