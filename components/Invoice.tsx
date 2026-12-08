"use client";
import { useQuery } from "@tanstack/react-query";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { bdt, dueOf, getBookings, getPayments, getRooms, getSettings, nights, nightsText } from "@/lib/api";

// A simple invoice. Shows the bill, what was paid, and what is left.
export function Invoice({ bookingId, onClose }: { bookingId: string; onClose: () => void }) {
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });

  const b = bookings.data?.find((x) => x.id === bookingId);
  const room = rooms.data?.find((r) => r.id === b?.roomId);
  const paid = (payments.data ?? []).filter((p) => p.bookingId === bookingId).reduce((s, p) => s + p.amount, 0);
  const deposit = (payments.data ?? []).filter((p) => p.bookingId === bookingId && p.kind === "Deposit").reduce((s, p) => s + p.amount, 0);
  const balance = b ? dueOf(b) - paid : 0;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Invoice</DialogTitle></DialogHeader>
        {!b || !settings.data ? <p className="text-sm text-stone-500">Loading…</p> : (
          <div className="space-y-4 text-sm">
            <div>
              <b className="text-base">{settings.data.hotelName}</b>
              <div className="text-stone-500">{settings.data.address} · {settings.data.phone}</div>
            </div>
            <div className="rounded-md bg-stone-100 p-3">
              <b>{b.guest}</b> · {b.phone}<br />
              Room {room?.number} ({room?.type}) · {b.checkIn} to {b.checkOut}
            </div>
            <table className="w-full">
              <tbody>
                <tr><td className="py-1">Room: {nightsText(nights(b.checkIn, b.checkOut))} × {bdt(room?.price ?? 0)}</td><td className="text-right">{bdt(b.total)}</td></tr>
                {!!b.extra && <tr><td className="py-1">Extra: {b.extraNote || "Additional charges"}</td><td className="text-right">{bdt(b.extra)}</td></tr>}
                <tr className="border-t font-semibold"><td className="py-1">Total</td><td className="text-right">{bdt(dueOf(b))}</td></tr>
                <tr><td className="py-1">Payment plan</td><td className="text-right">{b.paymentPlan}</td></tr>
                <tr><td className="py-1">Paid</td><td className="text-right">{bdt(paid)}</td></tr>
                {deposit > 0 && <tr><td className="py-1 pl-3 text-stone-500">of which advance deposit</td><td className="text-right text-stone-500">{bdt(deposit)}</td></tr>}
                <tr className="font-semibold"><td className="py-1">Balance due</td><td className="text-right">{bdt(balance)}</td></tr>
              </tbody>
            </table>
            <p className={`rounded-md p-3 ${balance > 0 ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}>
              {balance > 0
                ? `${bdt(balance)} is payable at the hotel.${deposit > 0 ? ` The ${bdt(deposit)} advance deposit has already been received.` : ""}`
                : "This stay is paid in full."}
            </p>
            <Button className="w-full" variant="outline" onClick={() => window.print()}><Printer className="mr-2 size-4" />Print invoice</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}