"use client";

import { validAmount } from "@/lib/validation";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Wallet } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Booking, PayMethod, PaymentKind, addPayment, bdt } from "@/lib/api";

const METHODS: PayMethod[] = ["Cash", "bKash", "Nagad", "Card", "Bank"];
const KINDS: PaymentKind[] = ["Deposit", "Balance", "Extra", "Payment"];

export function PaymentDialog({
  booking,
  balance,
  onClose,
}: {
  booking: Booking;
  balance: number;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [amount, setAmount] = useState(String(balance));
  const [method, setMethod] = useState<PayMethod>("Cash");
  const [kind, setKind] = useState<PaymentKind>(
    booking.payment_plan === "Advance deposit" ? "Balance" : "Deposit",
  );
  const [trxId, setTrxId] = useState("");
  const [status, setStatus] = useState<"Verified" | "Pending">("Verified");
  const [err, setErr] = useState("");

  const m = useMutation({
    mutationFn: () =>
      addPayment({
        bookingId: booking.id,
        amount: Number(amount),
        method,
        kind,
        trx_id: trxId.trim() || undefined,
        status,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["activities"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["audit", "logs"] });
      toast.success(
        status === "Pending"
          ? "Payment recorded. An admin must verify it."
          : "Payment saved",
      );
      onClose();
    },
    onError: (e: Error) => setErr(e.message),
  });

  const submit = () => {
    const n = Number(amount);
    if (!validAmount(n)) return setErr("Enter a whole amount above 0.");
    if (n > balance) return setErr(`The guest only owes ${bdt(balance)}.`);
    if (
      (method === "bKash" || method === "Nagad" || method === "Bank") &&
      !trxId.trim()
    ) {
      return setErr("Enter the TrxID for a mobile or bank payment.");
    }
    setErr("");
    m.mutate();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <p className="text-sm text-ink-500">
            {booking.guest} · {booking.phone}
          </p>
        </DialogHeader>

        <div className="flex items-center justify-between rounded-xl bg-forest-50 px-4 py-3.5">
          <span className="flex items-center gap-2 text-sm font-semibold text-forest-800">
            <Wallet className="size-4" />
            Balance due
          </span>
          <span className="font-display text-2xl font-semibold text-forest-950">
            {bdt(balance)}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="payment-amount"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Amount (BDT)
            </Label>
            <Input
              id="payment-amount"
              type="number"
              min={1}
              max={balance}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setErr("");
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="payment-kind"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Kind
            </Label>
            <Select value={kind} onValueChange={(v) => v && setKind(v as PaymentKind)}>
              <SelectTrigger id="payment-kind">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {KINDS.map((k) => (
                  <SelectItem key={k} value={k}>
                    {k}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="payment-method"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Payment method
            </Label>
            <Select
              value={method}
              onValueChange={(v) => v && setMethod(v as PayMethod)}
            >
              <SelectTrigger id="payment-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {METHODS.map((x) => (
                  <SelectItem key={x} value={x}>
                    {x}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="payment-status"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Status
            </Label>
            <Select
              value={status}
              onValueChange={(v) => v && setStatus(v as typeof status)}
            >
              <SelectTrigger id="payment-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Verified">Verified now</SelectItem>
                <SelectItem value="Pending">Pending verification</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label
              htmlFor="payment-trx"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              TrxID {method === "Cash" ? "(optional)" : ""}
            </Label>
            <Input
              id="payment-trx"
              value={trxId}
              maxLength={64}
              placeholder="bKash / Nagad / bank transaction ID"
              onChange={(e) => {
                setTrxId(e.target.value);
                setErr("");
              }}
            />
            <p className="text-xs text-ink-500">Each TrxID can be used only once.</p>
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
            {m.isPending ? "Saving…" : "Save payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
