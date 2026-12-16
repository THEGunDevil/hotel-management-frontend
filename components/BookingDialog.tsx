"use client";
import { useState } from "react";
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
  useSettings,
} from "@/lib/queries";

export function BookingDialog({ onClose }: { onClose: () => void }) {
  const settings = useSettings();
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
  const [err, setErr] = useState("");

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
  const percent = settings.data?.deposit_percent ?? 30;
  const advance = calculateDepositAmount(total, percent);

  const submit = () => {
    if (f.user_name.trim().length < 2) {
      return setErr("Enter the guest's name.");
    }

    if (!/^01\d{3}-?\d{6}$/.test(f.phone)) {
      return setErr("Enter a valid phone number, like 01712-345678.");
    }

    if (!valid) {
      return setErr("Check-out must be after check-in.");
    }

    if (!room) {
      return setErr("Select an available room.");
    }

    setErr("");

    create.mutate(
      {
        user_name: f.user_name,
        phone: f.phone,
        room_id: f.roomId,
        check_in: f.check_in,
        check_out: f.check_out,
        payment_plan: plan,
        ...(plan === "Advance deposit" && {
          deposit_method: method,
        }),
      },
      {
        onSuccess: () => {
          toast.success(
            plan === "Advance deposit"
              ? "Booking created with advance deposit"
              : "Booking created",
          );
          onClose();
        },
        onError: (e) => setErr(e.message),
      },
    );
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New booking</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Guest name</Label>
            <Input
              value={f.user_name}
              onChange={(e) => setF({ ...f, user_name: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Phone</Label>
            <Input
              value={f.phone}
              onChange={(e) => setF({ ...f, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Check-in</Label>
            <Input
              type="date"
              min={today()}
              value={f.check_in}
              onChange={(e) =>
                setF({ ...f, check_in: e.target.value, roomId: "" })
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Check-out</Label>
            <Input
              type="date"
              min={f.check_in}
              value={f.check_out}
              onChange={(e) =>
                setF({ ...f, check_out: e.target.value, roomId: "" })
              }
            />
          </div>

          <div className="col-span-2 space-y-1">
            <Label>Available room</Label>
            <Select
              value={f.roomId}
              items={options.map((r) => ({
                value: r.id,
                label: `Room ${r.number} · ${r.type} · ${bdt(r.price)}`,
              }))}
              onValueChange={(v) => v && setF({ ...f, roomId: v })}
              disabled={!valid}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    !valid
                      ? "Pick dates first"
                      : available.isFetching
                        ? "check_ing rooms…"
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
            {available.isError && (
              <p className="text-xs text-red-600">{available.error.message}</p>
            )}
          </div>

          <div className="col-span-2 space-y-1">
            <Label>Payment</Label>
            <Select
              value={plan}
              onValueChange={(v) => v && setPlan(v as PaymentPlan)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pay at hotel">
                  Pay at hotel (collect at check-in)
                </SelectItem>
                <SelectItem value="Advance deposit">
                  Advance deposit ({percent}%) now
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          {plan === "Advance deposit" && (
            <div className="col-span-2 space-y-1">
              <Label>Deposit method</Label>
              <Select
                value={method}
                onValueChange={(v) => v && setMethod(v as PayMethod)}
              >
                <SelectTrigger className="w-full">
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
          <div className="space-y-1 text-sm">
            <p>
              {nightsText(nights(f.check_in, f.check_out))} × {bdt(room.price)}{" "}
              = <b>{bdt(total)}</b>
            </p>
            {plan === "Advance deposit" ? (
              <p className="text-stone-600">
                Deposit now about <b>{bdt(advance)}</b> · Balance at hotel about{" "}
                <b>{bdt(total - advance)}</b>
              </p>
            ) : (
              <p className="text-stone-600">
                Collect <b>{bdt(total)}</b> at the hotel.
              </p>
            )}
          </div>
        )}
        {err && <p className="text-sm text-red-600">{err}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={create.isPending || settings.isLoading}
            onClick={submit}
          >
            {settings.isLoading
              ? "Loading…"
              : create.isPending
                ? "Saving…"
                : "Create booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
