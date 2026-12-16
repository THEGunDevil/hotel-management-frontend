"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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
import { Booking, bdt, check_out } from "@/lib/api";

// Staff can add extra charges (food, laundry, late check-out) before check_ing out.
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
  const qc = useQueryClient();
  const [extra, setExtra] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const extraNum = Number(extra) || 0;

  const m = useMutation({
    mutationFn: () => check_out(booking.id, extraNum, note),
    onSuccess: () => {
      ["bookings", "rooms", "activities"].forEach((k) =>
        qc.invalidateQueries({ queryKey: [k] }),
      );
      toast.success(`Room ${roomNo} is now available`);
      onDone(booking.id); // opens the invoice
    },
  });

  const submit = () => {
    if (extraNum < 0) return setErr("Extra charges cannot be negative.");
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
        </DialogHeader>
        <p className="text-sm text-stone-600">
          Room {roomNo} · Room charge {bdt(booking.total)}
        </p>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Extra charges (BDT, optional)</Label>
            <Input
              type="number"
              min={0}
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>What is it for?</Label>
            <Input
              placeholder="Example: dinner, laundry, late check-out"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>
        <p className="text-sm">
          New total: <b>{bdt(booking.total + extraNum)}</b>
        </p>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={m.isPending} onClick={submit}>
            {m.isPending ? "check_ing out…" : "Check out and show invoice"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
