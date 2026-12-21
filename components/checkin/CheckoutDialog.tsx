"use client";

import { validAmount } from "@/lib/validation";
import { useState } from "react";

import { toast } from "sonner";
import { Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Booking, bdt, nights, today } from "@/lib/api";
import { useCheckOutBooking } from "@/lib/queries";

// Staff can add extra charges (food, laundry, late check-out) before checking out.
export function CheckoutDialog({
  booking,
  roomNo,
  onClose,
  onDone,
}: {
  booking: Booking;
  roomNo: string;
  onClose: () => void;
  onDone: (id: string) => void;
}) {
  const checkout = useCheckOutBooking();
  const isOverstay = booking.check_out < today();
  const extraNights = isOverstay
    ? Math.max(1, nights(booking.check_out, today()))
    : 0;
  const pricePerNight =
    nights(booking.check_in, booking.check_out) > 0
      ? booking.total / nights(booking.check_in, booking.check_out)
      : 0;
  const suggestedExtra = isOverstay
    ? Math.round(pricePerNight * extraNights)
    : 0;
  const [extra, setExtra] = useState(
    suggestedExtra > 0 ? String(suggestedExtra) : "",
  );
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const extraNum = extra.trim() ? Number(extra) : 0;

  const m = {
    isPending: checkout.isPending,
    mutate: () =>
      checkout.mutate(
        { id: booking.id, extra: extraNum, note },
        {
          onSuccess: () => {
            toast.success(`Room ${roomNo} is now available`);
            onDone(booking.id); // opens the invoice
          },
          onError: (e: Error) => setErr(e.message || "Could not check out the guest."),
        },
      ),
  };

  const submit = () => {
    if (!validAmount(extraNum, true)) return setErr("Enter a whole, nonnegative extra charge.");
    if (extraNum > 0 && !note.trim())
      return setErr("Write what the extra charge is for.");
    setErr("");
    m.mutate();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Check out {booking.guest}</DialogTitle>
          <p className="text-sm text-ink-500">
            Room {roomNo} · {booking.check_in} → {booking.check_out}
          </p>
        </DialogHeader>

        {isOverstay && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
            <p className="font-semibold">
              Guest stayed beyond the booked check-out date
              {extraNights > 1 ? ` (${extraNights} extra nights)` : " (1 extra night)"}.
            </p>
            <p className="mt-0.5 text-xs">
              Add an extra charge if the stay should be billed. A suggested amount is
              filled in below.
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-sand-50/80 p-3.5">
            <p className="text-[0.68rem] font-bold tracking-wider text-ink-500 uppercase">
              Room charge
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-forest-950">
              {bdt(booking.total)}
            </p>
          </div>
          <div className="rounded-xl bg-forest-50 p-3.5">
            <p className="text-[0.68rem] font-bold tracking-wider text-forest-700 uppercase">
              New total
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-forest-950">
              {bdt(booking.total + Math.max(0, extraNum))}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label
              htmlFor="checkout-extra"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Extra charges (BDT, optional)
            </Label>
            <Input
              id="checkout-extra"
              type="number"
              min={0}
              placeholder="0"
              value={extra}
              onChange={(e) => {
                setExtra(e.target.value);
                setErr("");
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="checkout-note"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              What is it for?
            </Label>
            <Input
              id="checkout-note"
              placeholder="Example: dinner, laundry, late check-out"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <p className="text-xs text-ink-500">
              Required when an extra charge is added. It appears on the invoice.
            </p>
          </div>
        </div>

        {err && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {err}
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={m.isPending} onClick={submit}>
            {m.isPending ? (
              "Checking out…"
            ) : (
              <>
                <Receipt className="size-4" />
                Check out & show invoice
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
