"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Booking, PayMethod, addPayment, bdt } from "@/lib/api";

export function PaymentDialog({ booking, balance, onClose }: { booking: Booking; balance: number; onClose: () => void }) {
  const qc = useQueryClient();
  const [amount, setAmount] = useState(String(balance)); // starts with the full balance
  const [method, setMethod] = useState<PayMethod>("Cash");
  const [err, setErr] = useState("");

  const m = useMutation({
    mutationFn: () => addPayment({ bookingId: booking.id, amount: Number(amount), method }),
    onSuccess: () => { ["payments", "activities"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); toast.success("Payment saved"); onClose(); },
    onError: (e: Error) => setErr(e.message),
  });

  const submit = () => {
    const n = Number(amount);
    if (!(n > 0)) return setErr("Enter an amount above 0.");
    if (n > balance) return setErr(`The guest only owes ${bdt(balance)}.`);
    setErr(""); m.mutate();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Record payment for {booking.guest}</DialogTitle></DialogHeader>
        <p className="text-sm text-stone-600">Balance due: <b>{bdt(balance)}</b></p>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Amount (BDT)</Label><Input type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
          <div className="space-y-1"><Label>Payment method</Label>
            <Select value={method} onValueChange={(v) => v && setMethod(v as PayMethod)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["Cash", "Card", "Mobile Banking"].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
            </Select></div>
        </div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={m.isPending} onClick={submit}>{m.isPending ? "Saving…" : "Save payment"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}