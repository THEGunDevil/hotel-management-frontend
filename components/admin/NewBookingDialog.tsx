"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarPlus, Loader2, XIcon } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GuestPicker, type PickedUser } from "./GuestPicker";
import { RoomPicker } from "./RoomPicker";
import { bdt, nights, nightsText, today, tomorrow, type PayMethod, type Room } from "@/lib/api";
import { useCreateStaffBooking } from "@/lib/queries";

const METHODS: PayMethod[] = ["Cash", "bKash", "Nagad", "Card", "Bank"];

export function NewBookingDialog({
  onClose,
  defaults,
}: {
  onClose: () => void;
  defaults?: { room_id?: string; check_in?: string; check_out?: string };
}) {
  const create = useCreateStaffBooking();
  const [userName, setUserName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [picked, setPicked] = useState<PickedUser | null>(null);
  const [checkIn, setCheckIn] = useState(defaults?.check_in || today());
  const [checkOut, setCheckOut] = useState(defaults?.check_out || tomorrow());
  const [guests, setGuests] = useState(2);
  const [room, setRoom] = useState<Room | null>(null);
  const [source, setSource] = useState<"walk-in" | "phone" | "whatsapp">("walk-in");
  const [status, setStatus] = useState<"Pending" | "Confirmed">("Confirmed");
  const [checkInNow, setCheckInNow] = useState(false);
  const [note, setNote] = useState("");
  const [advance, setAdvance] = useState("");
  const [advanceMethod, setAdvanceMethod] = useState<PayMethod>("Cash");
  const [advanceTrx, setAdvanceTrx] = useState("");
  const [err, setErr] = useState("");

  const stayNights = nights(checkIn, checkOut);
  const total = room ? room.price * stayNights : 0;

  const submit = () => {
    if (userName.trim().length < 2) return setErr("Enter the guest name.");
    if (!/^01\d{9}$/.test(phone.replace(/[^0-9]/g, ""))) {
      return setErr("Enter a valid phone number, like 01711000111.");
    }
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return setErr("Enter a valid email, or leave it empty.");
    }
    if (!room) return setErr("Choose an available room.");
    if (stayNights < 1) return setErr("Check-out must be after check-in.");
    const advanceAmount = advance.trim() ? Number(advance) : 0;
    if (!Number.isFinite(advanceAmount) || advanceAmount < 0) {
      return setErr("Enter a valid advance amount.");
    }
    if (advanceAmount > total) return setErr("Advance cannot be more than the total.");
    if ((advanceMethod === "bKash" || advanceMethod === "Nagad") && advanceAmount > 0 && !advanceTrx.trim()) {
      return setErr("Enter the TrxID for a bKash or Nagad payment.");
    }
    setErr("");
    create.mutate(
      {
        user_name: userName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        user_id: picked?.id,
        room_id: room.id,
        check_in: checkIn,
        check_out: checkOut,
        guests,
        source,
        status: checkInNow ? "Confirmed" : status,
        note: note.trim() || undefined,
        check_in_now: checkInNow,
        advance_amount: advanceAmount > 0 ? advanceAmount : undefined,
        advance_method: advanceAmount > 0 ? advanceMethod : undefined,
        advance_trx_id: advanceAmount > 0 ? advanceTrx.trim() || undefined : undefined,
      },
      {
        onSuccess: (b) => {
          toast.success(
            checkInNow
              ? `${b.guest} checked in. Room is now occupied.`
              : `Booking ${b.booking_reference} created.`,
          );
          onClose();
        },
        onError: (e: Error) => setErr(e.message),
      },
    );
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarPlus className="size-5" />
            New booking
          </DialogTitle>
          <p className="text-sm text-ink-500">
            Staff booking. No SMS or email code is needed. The server checks
            availability and calculates the total.
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <GuestPicker
            phone={phone}
            onPhoneChange={setPhone}
            userName={userName}
            onUserNameChange={setUserName}
            picked={picked}
            onPick={setPicked}
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="nb-checkin" className="text-xs font-semibold text-ink-700">
                Check-in
              </Label>
              <Input
                id="nb-checkin"
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nb-checkout" className="text-xs font-semibold text-ink-700">
                Check-out
              </Label>
              <Input
                id="nb-checkout"
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nb-guests" className="text-xs font-semibold text-ink-700">
                Guests
              </Label>
              <Input
                id="nb-guests"
                type="number"
                min={1}
                max={10}
                value={guests}
                onChange={(e) => setGuests(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
              />
            </div>
          </div>

          <RoomPicker
            id="nb-room"
            checkIn={checkIn}
            checkOut={checkOut}
            guests={guests}
            value={defaults?.room_id && !room ? defaults.room_id : (room?.id ?? "")}
            onChange={setRoom}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ink-700">Booking source</Label>
              <Select value={source} onValueChange={(v) => v && setSource(v as typeof source)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="walk-in">Walk-in</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ink-700">Initial status</Label>
              <Select
                value={status}
                onValueChange={(v) => v && setStatus(v as typeof status)}
              >
                <SelectTrigger disabled={checkInNow}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="nb-email" className="text-xs font-semibold text-ink-700">
              Email (optional)
            </Label>
            <Input
              id="nb-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="guest@example.com"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="nb-advance" className="text-xs font-semibold text-ink-700">
                Advance payment (optional)
              </Label>
              <Input
                id="nb-advance"
                type="number"
                min={0}
                max={total || undefined}
                value={advance}
                placeholder="0"
                onChange={(e) => setAdvance(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ink-700">Method</Label>
              <Select
                value={advanceMethod}
                onValueChange={(v) => v && setAdvanceMethod(v as PayMethod)}
                disabled={!advance || Number(advance) <= 0}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {METHODS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nb-trx" className="text-xs font-semibold text-ink-700">
                TrxID (optional)
              </Label>
              <Input
                id="nb-trx"
                value={advanceTrx}
                maxLength={64}
                placeholder="bKash / Nagad TrxID"
                onChange={(e) => setAdvanceTrx(e.target.value)}
                disabled={!advance || Number(advance) <= 0}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="nb-note" className="text-xs font-semibold text-ink-700">
              Staff note (optional)
            </Label>
            <Textarea
              id="nb-note"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Room preference, arrival time, or other details."
            />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-forest-950/10 bg-sand-50/70 p-3 text-sm">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={checkInNow}
              onChange={(e) => {
                setCheckInNow(e.target.checked);
                setSource("walk-in");
              }}
            />
            <span>
              <b className="block text-forest-950">Book and check in now</b>
              <span className="text-xs text-ink-500">
                Creates a Checked-in booking and marks the room Occupied in one step.
              </span>
            </span>
          </label>

          {room && stayNights > 0 && (
            <div className="flex items-center justify-between rounded-xl border border-forest-950/8 bg-forest-50 px-4 py-3 text-sm">
              <span className="text-ink-600">
                {nightsText(stayNights)} × {bdt(room.price)}
              </span>
              <b className="font-display text-lg text-forest-950">{bdt(total)}</b>
            </div>
          )}

          {err && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {err}
            </p>
          )}
        </div>

        <DialogFooter className="sticky -bottom-5 z-10 -mt-5 bg-sand-50">
          <Button variant="outline" onClick={onClose} disabled={create.isPending}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={create.isPending}>
            {create.isPending && <Loader2 className="size-4 animate-spin" />}
            {create.isPending
              ? "Saving…"
              : checkInNow
                ? "Book and check in now"
                : "Create booking"}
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
