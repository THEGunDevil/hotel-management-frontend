"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, CheckCircle2, Wallet } from "lucide-react";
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
import {
  PayMethod,
  PaymentPlan,
  Room,
  bdt,
  createBooking,
  calculateDepositAmount,
  getSettings,
  nights,
  nightsText,
} from "@/lib/api";

// const depositMethods: PayMethod[] = ["Card", "Mobile Banking"];
const depositMethods: PayMethod[] = ["Cash", "Mobile Banking"];

export function ReserveDialog({
  room,
  check_in,
  check_out,
  onClose,
}: {
  room: Room;
  check_in: string;
  check_out: string;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  // const [plan, setPlan] = useState<PaymentPlan>("Advance deposit");
  const [plan, setPlan] = useState<PaymentPlan>("Pay at hotel");
  const [method, setMethod] = useState<PayMethod>("Cash");
  const [err, setErr] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<{
    plan: PaymentPlan;
    deposit: number;
    method: PayMethod;
  } | null>(null);

  // Pre-fill guest details from localStorage ("prh_session") if present
  const [f, setF] = useState(() => {
    const prev = { guest: "", phone: "", email: "" };
    if (typeof window === "undefined") return prev;
    try {
      const raw = localStorage.getItem("prh_session");
      if (!raw) return prev;
      const saved = JSON.parse(raw);
      return {
        guest: prev.guest || saved.name || "",
        phone:
          prev.phone ||
          saved.phone ||
          (typeof saved.identifier === "string" &&
          /^01\d/.test(saved.identifier)
            ? saved.identifier
            : ""),
        email:
          prev.email ||
          saved.email ||
          (typeof saved.identifier === "string" &&
          saved.identifier.includes("@")
            ? saved.identifier
            : ""),
      };
    } catch {
      return prev;
    }
  });

  const total = nights(check_in, check_out) * room.price;
  const percent = settings.data?.deposit_percent ?? 30;
  const advance = calculateDepositAmount(total, percent);
  const deposit = plan === "Advance deposit" ? advance : 0;

  const book = useMutation({
    mutationFn: async () => {
      await createBooking({
        user_name: f.guest.trim(),
        phone: f.phone.trim(),
        room_id: room.id,
        check_in: check_in,
        check_out: check_out,
        payment_plan: plan,
        deposit_method: plan === "Advance deposit" ? method : undefined,
      });
      return { plan, deposit, method };
    },
    onSuccess: (saved) => {
      [
        "bookings",
        "activities",
        "payments",
        "available-rooms",
        "rooms",
      ].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      setReceipt(saved);
    },
    onError: (e: Error) => setErr({ form: e.message }),
  });

  const submit = () => {
    const e: Record<string, string> = {};
    if (f.guest.trim().length < 2) e.guest = "Enter your full name.";
    if (!/^01\d{3}-?\d{6}$/.test(f.phone.trim()))
      e.phone = "Enter a valid phone number, like 01712-345678.";
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email.trim()))
      e.email = "Enter a valid email, or leave it empty.";
    if (plan === "Advance deposit" && advance <= 0)
      e.form =
        "Advance deposit is not available right now. Choose pay at hotel.";
    setErr(e);
    if (!Object.keys(e).length) book.mutate();
  };

  const field = (k: keyof typeof f, label: string) => (
    <div className="space-y-1">
      <Label>{label}</Label>
      <Input
        value={f[k]}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
      />
      {err[k] && <p className="text-xs text-red-600">{err[k]}</p>}
    </div>
  );

  const option = (
    value: PaymentPlan,
    icon: React.ReactNode,
    title: string,
    children: React.ReactNode,
  ) => (
    <button
      type="button"
      aria-pressed={plan === value}
      onClick={() => setPlan(value)}
      className={`rounded-lg border p-3 text-left transition-colors ${
        plan === value
          ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/20"
          : "border-stone-200 bg-white hover:border-stone-300"
      }`}
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        {icon}
        {title}
      </span>
      <span className="mt-1 block text-xs text-stone-600">{children}</span>
    </button>
  );

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {receipt ? (
          <div className="space-y-3 py-4 text-center">
            <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
            <h2 className="text-lg font-semibold">
              {receipt.plan === "Advance deposit"
                ? "Booking confirmed"
                : "Request received"}
            </h2>
            {receipt.plan === "Advance deposit" ? (
              <p className="text-sm text-stone-600">
                Thank you, {f.guest}. We received your{" "}
                <b>{bdt(receipt.deposit)}</b> advance deposit by{" "}
                {receipt.method}. Room {room.number} is booked for {check_in} to{" "}
                {check_out}. Please pay <b>{bdt(total - receipt.deposit)}</b> at
                the hotel when you arrive.
              </p>
            ) : (
              <p className="text-sm text-stone-600">
                Thank you, {f.guest}. We saved Room {room.number} for {check_in}{" "}
                to {check_out}. We will call you on {f.phone} to confirm, and
                you can pay <b>{bdt(total)}</b> at the hotel.
              </p>
            )}
            {receipt.plan === "Advance deposit" && (
              <p className="text-xs text-stone-500">
                The deposit is part of your room total, not an extra charge.
              </p>
            )}
            <Button onClick={onClose}>Done</Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>
                Book Room {room.number} · {room.type}
              </DialogTitle>
            </DialogHeader>
            <p className="text-sm text-stone-600">
              {check_in} to {check_out} ·{" "}
              {nightsText(nights(check_in, check_out))} · <b>{bdt(total)}</b>
            </p>

            <div className="space-y-3">
              {field("guest", "Full name")}
              {field("phone", "Phone")}
              {field("email", "Email (optional)")}
            </div>

            <div className="space-y-2">
              <Label>How would you like to pay?</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {/* {option(
                  "Advance deposit",
                  <Wallet className="size-4 text-emerald-700" />,
                  "Advance deposit",
                  <>
                    Pay {bdt(advance)} now · {bdt(total - advance)} at the hotel
                  </>
                )} */}
                {option(
                  "Pay at hotel",
                  <Building2 className="size-4 text-stone-600" />,
                  "Pay at hotel",
                  <>No payment now · {bdt(total)} at check-in</>,
                )}
              </div>
              {/* {plan === "Advance deposit" && (
                <div className="space-y-1">
                  <Label>Deposit payment method</Label>
                  <Select
                    value={method}
                    onValueChange={(v) => v && setMethod(v as PayMethod)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {depositMethods.map((x) => (
                        <SelectItem key={x} value={x}>
                          {x}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )} */}
            </div>

            <div className="space-y-1 rounded-md bg-stone-100 p-3 text-sm">
              <div className="flex justify-between">
                <span>
                  {nightsText(nights(check_in, check_out))} × {bdt(room.price)}
                </span>
                <b>{bdt(total)}</b>
              </div>
              {plan === "Advance deposit" ? (
                <>
                  <div className="flex justify-between text-emerald-700">
                    <span>Pay now (advance deposit)</span>
                    <b>{bdt(advance)}</b>
                  </div>
                  <div className="flex justify-between">
                    <span>Pay at the hotel</span>
                    <b>{bdt(total - advance)}</b>
                  </div>
                </>
              ) : (
                <div className="flex justify-between">
                  <span>Pay at the hotel</span>
                  <b>{bdt(total)}</b>
                </div>
              )}
            </div>

            {err.form && <p className="text-sm text-red-600">{err.form}</p>}
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                disabled={book.isPending || settings.isLoading}
                onClick={submit}
              >
                {settings.isLoading
                  ? "Loading…"
                  : book.isPending
                    ? "Booking…"
                    : plan === "Advance deposit"
                      ? `Pay ${bdt(advance)} & confirm`
                      : "Request booking"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
