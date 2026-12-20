"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarDays, CreditCard, UserRound, XIcon } from "lucide-react";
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
  bdt,
  calculateDepositAmount,
  nights,
  nightsText,
  today,
} from "@/lib/api";
import {
  useAvailableRooms,
  useCreateBooking,
  useSiteSettings,
} from "@/lib/queries";

export function BookingDialog({ onClose }: { onClose: () => void }) {
  const site = useSiteSettings();
  const create = useCreateBooking();
  const [f, setF] = useState({
    user_name: "",
    phone: "",
    roomId: "",
    check_in: today(),
    check_out: "",
  });
  const [plan, setPlan] = useState<PaymentPlan>("Pay at hotel");
  const [method, setMethod] = useState<PayMethod>("Cash");
  const [err, setErr] = useState<Record<string, string>>({});

  const valid = f.check_out > f.check_in;
  // The backend says which rooms are free. guests = 1 because staff pick the room themselves.
  const available = useAvailableRooms(
    { check_in: f.check_in, check_out: f.check_out, guests: 1 },
    valid,
  );
  const options = valid ? (available.data ?? []) : [];
  const room = options.find((r) => r.id === f.roomId);

  // These are previews. The backend works out the real total and deposit.
  const total = room ? nights(f.check_in, f.check_out) * room.price : 0;
  const percent = site.deposit_percent;
  const depositEnabled = site.deposit_enabled;
  const activePlan: PaymentPlan = depositEnabled ? plan : "Pay at hotel";
  const advance = calculateDepositAmount(total, percent);

  const submit = () => {
    const e: Record<string, string> = {};
    if (f.user_name.trim().length < 2)
      e.user_name = "Enter the guest's name.";
    if (!/^01\d{3}-?\d{6}$/.test(f.phone))
      e.phone = "Enter a valid phone number, like 01712-345678.";
    if (!valid) e.check_out = "Check-out must be after check-in.";
    if (!room) e.roomId = "Select an available room.";
    setErr(e);
    if (Object.keys(e).length) return;

    create.mutate(
      {
        user_name: f.user_name,
        phone: f.phone,
        room_id: f.roomId,
        check_in: f.check_in,
        check_out: f.check_out,
        payment_plan: activePlan,
        ...(activePlan === "Advance deposit" && { deposit_method: method }),
      },
      {
        onSuccess: () => {
          toast.success(
            activePlan === "Advance deposit"
              ? "Booking created with advance deposit"
              : "Booking created",
          );
          onClose();
        },
        onError: (e) => setErr({ form: e.message }),
      },
    );
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <DialogHeader>
          <DialogTitle>New booking</DialogTitle>
          <p className="text-sm text-ink-500">
            Create a stay for a walk-in or phone guest.
          </p>
        </DialogHeader>

        <div className="space-y-5">
          {/* Guest */}
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-clay-600 uppercase">
              <UserRound className="size-3.5" />
              Guest details
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="bk-name"
                  className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                >
                  Guest name
                </Label>
                <Input
                  id="bk-name"
                  value={f.user_name}
                  placeholder="Full name"
                  onChange={(e) => setF({ ...f, user_name: e.target.value })}
                  aria-invalid={!!err.user_name}
                />
                {err.user_name && (
                  <p className="text-xs font-medium text-red-600">
                    {err.user_name}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="bk-phone"
                  className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                >
                  Phone
                </Label>
                <Input
                  id="bk-phone"
                  type="tel"
                  value={f.phone}
                  placeholder="01712-345678"
                  onChange={(e) => setF({ ...f, phone: e.target.value })}
                  aria-invalid={!!err.phone}
                />
                {err.phone && (
                  <p className="text-xs font-medium text-red-600">{err.phone}</p>
                )}
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-clay-600 uppercase">
              <CalendarDays className="size-3.5" />
              Stay dates
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="bk-check-in"
                  className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                >
                  Check-in
                </Label>
                <Input
                  id="bk-check-in"
                  type="date"
                  min={today()}
                  value={f.check_in}
                  onChange={(e) =>
                    setF({ ...f, check_in: e.target.value, roomId: "" })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="bk-check-out"
                  className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                >
                  Check-out
                </Label>
                <Input
                  id="bk-check-out"
                  type="date"
                  min={f.check_in}
                  value={f.check_out}
                  onChange={(e) =>
                    setF({ ...f, check_out: e.target.value, roomId: "" })
                  }
                  aria-invalid={!!err.check_out}
                />
                {err.check_out && (
                  <p className="text-xs font-medium text-red-600">
                    {err.check_out}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Room */}
          <div className="space-y-1.5">
            <Label
              htmlFor="bk-room"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Available room
            </Label>
            <Select
              value={f.roomId}
              items={options.map((r) => ({
                value: r.id,
                label: `Room ${r.number} · ${r.type} · ${bdt(r.price)}`,
              }))}
              onValueChange={(v) => v && setF({ ...f, roomId: v })}
              disabled={!valid}
            >
              <SelectTrigger id="bk-room" aria-invalid={!!err.roomId}>
                <SelectValue
                  placeholder={
                    !valid
                      ? "Pick dates first"
                      : available.isFetching
                        ? "Checking rooms…"
                        : options.length
                          ? "Choose a room"
                          : "No rooms free for these dates"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {options.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    Room {r.number} · {r.type} · {bdt(r.price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {err.roomId && (
              <p className="text-xs font-medium text-red-600">{err.roomId}</p>
            )}
            {available.isError && (
              <p className="text-xs text-red-600">{available.error.message}</p>
            )}
          </div>

          {/* Payment */}
          <div className="space-y-3 rounded-xl border border-forest-950/8 bg-sand-50/70 p-4">
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-clay-600 uppercase">
              <CreditCard className="size-3.5" />
              Payment
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="bk-plan"
                  className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                >
                  Payment plan
                </Label>
                <Select
                  value={activePlan}
                  onValueChange={(v) => v && setPlan(v as PaymentPlan)}
                >
                  <SelectTrigger id="bk-plan">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pay at hotel">
                      Pay at hotel (collect at check-in)
                    </SelectItem>
                    {depositEnabled && (
                      <SelectItem value="Advance deposit">
                        Advance deposit ({percent}%) now
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              {activePlan === "Advance deposit" && (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="bk-method"
                    className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                  >
                    Deposit method
                  </Label>
                  <Select
                    value={method}
                    onValueChange={(v) => v && setMethod(v as PayMethod)}
                  >
                    <SelectTrigger id="bk-method">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["Cash", "Card", "Mobile Banking"].map((x) => (
                        <SelectItem key={x} value={x}>
                          {x}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {room && (
              <div className="space-y-1 border-t border-forest-950/8 pt-3 text-sm">
                <div className="flex justify-between text-ink-700">
                  <span>
                    {nightsText(nights(f.check_in, f.check_out))} ×{" "}
                    {bdt(room.price)}
                  </span>
                  <b className="text-forest-950">{bdt(total)}</b>
                </div>
                {activePlan === "Advance deposit" ? (
                  <p className="text-xs leading-5 text-ink-500">
                    Deposit now about{" "}
                    <b className="text-forest-800">{bdt(advance)}</b> · balance
                    at hotel about{" "}
                    <b className="text-forest-800">{bdt(total - advance)}</b>
                  </p>
                ) : (
                  <p className="text-xs leading-5 text-ink-500">
                    Collect <b className="text-forest-800">{bdt(total)}</b> at
                    the hotel.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {err.form && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {err.form}
          </p>
        )}

        <DialogFooter className="sticky -bottom-5 z-10 -mt-5 bg-sand-50">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={create.isPending}
            onClick={submit}
          >
            {create.isPending ? "Saving…" : "Create booking"}
          </Button>
        </DialogFooter>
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
