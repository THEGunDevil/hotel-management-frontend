"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  User,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import {
  Booking,
  PayMethod,
  PaymentPlan,
  Room,
  bdt,
  calculateDepositAmount,
  createBooking,
  nights,
  nightsText,
  resendBookingOtp,
  verifyBookingOtp,
} from "@/lib/api";
import { validName, validPhone, validEmail, validStay } from "@/lib/validation";
import { useSiteSettings } from "@/lib/queries";

export function ReserveDialog({
  room,
  check_in,
  check_out,
  guests,
  onClose,
}: {
  room: Room;
  check_in: string;
  check_out: string;
  guests: number;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const site = useSiteSettings();
  const [plan, setPlan] = useState<PaymentPlan>("Pay at hotel");
  const [err, setErr] = useState<Record<string, string>>({});
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [pending, setPending] = useState<{ id: string; phone: string } | null>(
    null,
  );
  const [code, setCode] = useState("");
  const [otpErr, setOtpErr] = useState("");
  const [otpMsg, setOtpMsg] = useState("");
  const [receipt, setReceipt] = useState<{
    plan: PaymentPlan;
    deposit: number;
    method?: PayMethod;
    booking: Booking;
  } | null>(null);

  // Pre-fill guest details from localStorage ("prh_session") if present.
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

  const stayNights = Math.max(1, nights(check_in, check_out));
  const total = stayNights * room.price;
  const percent = site.deposit_percent;
  const depositEnabled = site.deposit_enabled;
  const activePlan: PaymentPlan = depositEnabled
    ? plan
    : "Pay at hotel";
  const advance = calculateDepositAmount(total, percent);
  const deposit = activePlan === "Advance deposit" ? advance : 0;

  const refreshLists = () => {
    ["bookings", "activities", "payments", "available-rooms", "rooms"].forEach(
      (k) => qc.invalidateQueries({ queryKey: [k] }),
    );
  };

  const book = useMutation({
    mutationFn: async () =>
      createBooking({
        user_name: f.guest.trim(),
        phone: f.phone.trim(),
        room_id: room.id,
        guests,
        check_in,
        check_out,
        payment_plan: activePlan,
        deposit_method: activePlan === "Advance deposit" ? "Cash" : undefined,
        website,
        turnstile_token: turnstileToken || undefined,
      }),
    onSuccess: (created) => {
      refreshLists();
      if (created.verification_required) {
        setPending({ id: created.id, phone: created.phone || f.phone.trim() });
        setCode("");
        setOtpErr("");
        setOtpMsg("");
      } else {
        setReceipt({
          plan: activePlan,
          deposit,
          method: activePlan === "Advance deposit" ? "Cash" : undefined,
          booking: created,
        });
      }
    },
    onError: (e: Error) => setErr({ form: e.message }),
  });

  const verify = useMutation({
    mutationFn: async () => {
      if (!pending) throw new Error("Missing booking request.");
      return verifyBookingOtp(pending.id, code);
    },
    onSuccess: (booking) => {
      refreshLists();
      setPending(null);
      setReceipt({
        plan: activePlan,
        deposit,
        method: activePlan === "Advance deposit" ? "Cash" : undefined,
        booking,
      });
    },
    onError: (e: Error) => setOtpErr(e.message),
  });

  const resend = useMutation({
    mutationFn: async () => {
      if (!pending) throw new Error("Missing booking request.");
      return resendBookingOtp(pending.id);
    },
    onSuccess: () => {
      setOtpErr("");
      setOtpMsg("A new code was sent.");
    },
    onError: (e: Error) => setOtpErr(e.message),
  });

  const submit = () => {
    const e: Record<string, string> = {};
    if (!validName(f.guest)) e.guest = "Enter your full name.";
    if (!validPhone(f.phone))
      e.phone = "Enter a valid phone number, like 01712-345678.";
    if (f.email.trim() && !validEmail(f.email))
      e.email = "Enter a valid email, or leave it empty.";
    if (!validStay(check_in, check_out)) e.form = "Choose valid dates within the allowed stay length.";
    if (guests < 1 || guests > room.capacity) e.form = "Choose a room with enough space.";
    if (activePlan === "Advance deposit" && advance <= 0)
      e.form = "Advance deposit is not available right now. Choose pay at hotel.";
    setErr(e);
    if (!Object.keys(e).length) book.mutate();
  };

  const field = (
    k: "guest" | "phone" | "email",
    label: string,
    icon: React.ReactNode,
    type = "text",
    placeholder = "",
  ) => (
    <div className="space-y-1.5">
      <Label
        htmlFor={`reserve-${k}`}
        className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
      >
        {label}
      </Label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-500/60">
          {icon}
        </span>
        <Input
          id={`reserve-${k}`}
          type={type}
          value={f[k]}
          placeholder={placeholder}
          onChange={(e) => setF({ ...f, [k]: e.target.value })}
          aria-invalid={!!err[k]}
          className="h-11 rounded-xl pl-10"
        />
      </div>
      {err[k] && <p className="text-xs font-medium text-red-600">{err[k]}</p>}
    </div>
  );

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-xl scrollbar-none [&::-webkit-scrollbar]:hidden"
      >
        {receipt ? (
          <div className="space-y-5 py-2 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-forest-50 text-forest-700">
              <CheckCircle2 className="size-8" />
            </span>
            <div className="space-y-1.5">
              <DialogTitle className="text-center text-2xl">
                {receipt.plan === "Advance deposit"
                  ? "Booking confirmed"
                  : "Request received"}
              </DialogTitle>
              <p className="text-sm text-ink-500">
                Thank you, {f.guest || receipt.booking.guest}. Your room is
                reserved.
              </p>
            </div>

            {receipt.booking.booking_reference && (
              <div className="rounded-xl border border-dashed border-forest-950/20 bg-cream-50 px-4 py-3">
                <p className="text-[0.68rem] font-bold tracking-[0.16em] text-clay-600 uppercase">
                  Booking reference
                </p>
                <p className="mt-1 font-mono text-xl font-bold tracking-wider text-forest-950">
                  {receipt.booking.booking_reference}
                </p>
                <p className="mt-1 text-xs text-ink-500">
                  Keep this handy to look up your booking later.
                </p>
              </div>
            )}

            <div className="rounded-xl border border-forest-950/8 bg-sand-50/70 p-4 text-left text-sm text-ink-700">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <div>
                  <p className="text-[0.68rem] font-bold tracking-wider text-ink-500 uppercase">
                    Room
                  </p>
                  <p className="font-semibold text-forest-950">
                    Room {room.number} · {room.type}
                  </p>
                </div>
                <div>
                  <p className="text-[0.68rem] font-bold tracking-wider text-ink-500 uppercase">
                    Stay
                  </p>
                  <p className="font-semibold text-forest-950">
                    {check_in} → {check_out}
                  </p>
                </div>
                <div>
                  <p className="text-[0.68rem] font-bold tracking-wider text-ink-500 uppercase">
                    Nights
                  </p>
                  <p className="font-semibold text-forest-950">
                    {nightsText(stayNights)}
                  </p>
                </div>
                <div>
                  <p className="text-[0.68rem] font-bold tracking-wider text-ink-500 uppercase">
                    Total
                  </p>
                  <p className="font-semibold text-forest-950">{bdt(total)}</p>
                </div>
              </div>
              <div className="mt-3 border-t border-forest-950/8 pt-3 text-xs leading-6">
                {receipt.plan === "Advance deposit" ? (
                  <>We received {bdt(receipt.deposit)} by {receipt.method}. Please pay {bdt(total - receipt.deposit)} at the hotel on arrival.</>
                ) : (
                  <>Pay {bdt(total)} at the hotel when you arrive. The front desk will call {f.phone || receipt.booking.phone} to confirm your stay.</>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
              <Link
                href="/my-bookings"
                className="site-btn-ghost h-10 text-sm"
                onClick={onClose}
              >
                View my bookings
              </Link>
              <Button onClick={onClose} className="h-10 rounded-xl px-6">
                Done
              </Button>
            </div>
          </div>
        ) : pending ? (
          <div className="space-y-4 py-1">
            <DialogHeader>
              <span className="grid size-12 place-items-center rounded-2xl bg-forest-900 text-gold-400">
                <LockKeyhole className="size-5" />
              </span>
              <DialogTitle>Verify your phone</DialogTitle>
            </DialogHeader>
            <p className="text-sm leading-7 text-ink-500">
              We sent a 6-digit code to{" "}
              <b className="font-semibold text-forest-950">{pending.phone}</b>.
              Enter it to confirm your booking request.
            </p>
            <Input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="••••••"
              aria-label="6-digit verification code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, ""));
                setOtpErr("");
              }}
              className="h-14 rounded-xl text-center font-mono text-2xl tracking-[0.5em]"
            />
            {otpErr && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {otpErr}
              </p>
            )}
            {otpMsg && (
              <p
                role="status"
                className="rounded-lg border border-forest-200 bg-forest-50 px-3 py-2 text-sm text-forest-800"
              >
                {otpMsg}
              </p>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                disabled={resend.isPending}
                onClick={() => resend.mutate()}
              >
                {resend.isPending ? "Sending…" : "Send a new code"}
              </Button>
              <Button
                disabled={code.length !== 6 || verify.isPending}
                onClick={() => verify.mutate()}
              >
                {verify.isPending ? "Checking…" : "Verify & continue"}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Reserve Room {room.number}</DialogTitle>
            </DialogHeader>

            {/* Room summary */}
            <div className="flex items-center gap-4 rounded-xl border border-forest-950/8 bg-cream-50/70 p-3">
              <div className="relative hidden size-20 shrink-0 overflow-hidden rounded-xl bg-sand-200 sm:block">
                {room.image && (
                  <Image
                    src={room.image}
                    alt={`${room.type} room`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-semibold text-forest-950">
                  {room.type} Room
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="size-3.5" />
                    {check_in} → {check_out}
                  </span>
                  <span>{nightsText(stayNights)}</span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl font-semibold text-forest-950">
                  {bdt(total)}
                </p>
                <p className="text-[0.68rem] text-ink-500">total stay</p>
              </div>
            </div>

            <div className="space-y-3.5">
              {field("guest", "Full name", <User className="size-4" />, "text", "Your full name")}
              {field("phone", "Phone", <Phone className="size-4" />, "tel", "01712-345678")}
              {field("email", "Email (optional)", <Mail className="size-4" />, "email", "you@example.com")}
              {/* Honeypot field: people never see or fill this. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
              />
            </div>

            <div className="space-y-2.5">
              <Label className="text-xs font-semibold tracking-wider text-ink-700 uppercase">
                How would you like to pay?
              </Label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={activePlan === "Pay at hotel"}
                  onClick={() => setPlan("Pay at hotel")}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    activePlan === "Pay at hotel"
                      ? "border-forest-600/30 bg-forest-50/60 ring-2 ring-forest-600/10"
                      : "border-forest-950/10 bg-white hover:border-forest-950/20"
                  }`}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-forest-700 shadow-xs">
                    <Building2 className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-forest-950">Pay at hotel</p>
                    <p className="mt-0.5 text-xs leading-5 text-ink-500">
                      No payment now. Pay {bdt(total)} at the front desk when you
                      arrive. The desk will call to confirm your request.
                    </p>
                  </div>
                </button>
                {depositEnabled && (
                  <button
                    type="button"
                    aria-pressed={activePlan === "Advance deposit"}
                    onClick={() => setPlan("Advance deposit")}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      activePlan === "Advance deposit"
                        ? "border-forest-600/30 bg-forest-50/60 ring-2 ring-forest-600/10"
                        : "border-forest-950/10 bg-white hover:border-forest-950/20"
                    }`}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-forest-700 shadow-xs">
                      <CreditCard className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-forest-950">
                        Advance deposit ({percent}%)
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-ink-500">
                        Pay {bdt(advance)} now to confirm right away. Pay the
                        rest at the hotel.
                      </p>
                    </div>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2 rounded-xl bg-sand-50/80 p-4 text-sm">
              <div className="flex justify-between text-ink-700">
                <span>
                  {nightsText(stayNights)} × {bdt(room.price)}
                </span>
                <b className="text-forest-950">{bdt(total)}</b>
              </div>
              {activePlan === "Advance deposit" ? (
                <>
                  <div className="flex justify-between text-forest-700">
                    <span>Pay now (advance deposit)</span>
                    <b>{bdt(advance)}</b>
                  </div>
                  <div className="flex justify-between text-ink-700">
                    <span>Pay at the hotel</span>
                    <b>{bdt(total - advance)}</b>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-ink-700">
                  <span>Pay at the hotel</span>
                  <b className="text-forest-950">{bdt(total)}</b>
                </div>
              )}
            </div>

            <TurnstileWidget onToken={setTurnstileToken} />

            {err.form && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {err.form}
              </p>
            )}

            <p className="flex items-start gap-2 text-xs leading-5 text-ink-500">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-forest-600" />
              Your details are only used for this reservation. By requesting a
              room you agree to our house rules and check-in times.
            </p>

            <DialogFooter className="sticky -bottom-5 z-10 -mt-5 bg-sand-50">
              <Button variant="outline" className="h-10" onClick={onClose}>
                Cancel
              </Button>
              <Button
                className="h-10"
                disabled={book.isPending}
                onClick={submit}
              >
                {book.isPending ? "Sending request…" : "Request booking"}
              </Button>
            </DialogFooter>
          </>
        )}
        <DialogClose
          render={
            <Button
              variant="ghost"
              className="fixed top-3 right-3 z-20"
              size="icon-sm"
            />
          }
        >
          <XIcon />
          <span className="sr-only">Close</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
