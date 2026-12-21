"use client";

import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { CalendarDays, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { validName, validPhone, validStay } from "@/lib/validation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bdt, nights, nightsText, today, tomorrow } from "@/lib/api";
import { useAvailableRooms, useWalkInBooking } from "@/lib/queries";

/** Walk-in check-in: creates a Checked-in booking and occupies the room in one call. */
export function WalkInForm() {
  const router = useRouter();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const walkIn = useWalkInBooking();
  const [f, setF] = useState({
    user_name: "",
    phone: "",
    room_id: "",
    check_in: today(),
    check_out: tomorrow(),
  });
  const [err, setErr] = useState<Record<string, string>>({});

  const valid = mounted && f.check_in === today() && validStay(f.check_in, f.check_out);
  const available = useAvailableRooms(
    { check_in: f.check_in, check_out: f.check_out, guests: 1 },
    valid,
  );
  const rooms = valid ? (available.data ?? []) : [];
  const room = rooms.find((r) => r.id === f.room_id);
  const stayNights = valid ? Math.max(1, nights(f.check_in, f.check_out)) : 1;
  const total = room ? room.price * stayNights : 0;

  const submit = () => {
    const e: Record<string, string> = {};
    if (!validName(f.user_name))
      e.user_name = "Enter the guest's name.";
    if (!validPhone(f.phone))
      e.phone = "Enter a valid phone number, like 01712-345678.";
    if (!valid) e.check_out = "Choose a valid check-out within the allowed stay length.";
    if (!room) e.room_id = "Select an available room.";
    setErr(e);
    if (Object.keys(e).length) return;

    walkIn.mutate(
      {
        user_name: f.user_name.trim(),
        phone: f.phone.trim(),
        room_id: f.room_id,
        check_in: f.check_in,
        check_out: f.check_out,
        payment_plan: "Pay at hotel",
      },
      {
        onSuccess: () => {
          toast.success(`${f.user_name.trim()} is checked in. Room is now occupied.`);
          router.push("/admin/check-in-out");
        },
        onError: (error) =>
          setErr({ form: error.message || "Could not create the walk-in." }),
      },
    );
  };

  if (!mounted) return <p className="text-sm text-ink-500">Loading…</p>;

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate className="space-y-6">
      <header className="space-y-2 border-b border-forest-950/10 pb-5">
        <h1 className="font-heading text-2xl font-bold text-forest-950">Walk-in check-in</h1>
        <p className="text-sm text-ink-500">Creates the booking and marks the room occupied in one step.</p>
      </header>
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-clay-600 uppercase">
              <UserRound className="size-3.5" />
              Guest
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="walkin-name">Guest name</Label>
                <Input
                  id="walkin-name"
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
                <Label htmlFor="walkin-phone">Phone</Label>
                <Input
                  id="walkin-phone"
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

          <div className="space-y-2">
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-clay-600 uppercase">
              <CalendarDays className="size-3.5" />
              Stay
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="walkin-check-in">Check-in</Label>
                <Input
                  id="walkin-check-in"
                  type="date"
                  readOnly
                  value={f.check_in}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="walkin-check-out">Check-out</Label>
                <Input
                  id="walkin-check-out"
                  type="date"
                  min={tomorrow()}
                  value={f.check_out}
                  onChange={(e) =>
                    setF({ ...f, check_out: e.target.value, room_id: "" })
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

          <div className="space-y-1.5">
            <Label htmlFor="walkin-room">Available room</Label>
            <Select
              value={f.room_id}
              items={rooms.map((r) => ({
                value: r.id,
                label: `Room ${r.number} · ${r.type} · ${bdt(r.price)}`,
              }))}
              onValueChange={(v) => v && setF({ ...f, room_id: v })}
              disabled={!valid || available.isFetching}
            >
              <SelectTrigger id="walkin-room" aria-invalid={!!err.room_id}>
                <SelectValue
                  placeholder={
                    !valid
                      ? "Pick dates first"
                      : available.isFetching
                        ? "Checking rooms…"
                        : rooms.length
                          ? "Choose a room"
                          : "No rooms free for these dates"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {rooms.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    Room {r.number} · {r.type} · {bdt(r.price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {err.room_id && (
              <p className="text-xs font-medium text-red-600">{err.room_id}</p>
            )}
            {available.isError && (
              <p className="text-xs text-red-600">{available.error.message}</p>
            )}
          </div>

          {room && (
            <div className="flex items-center justify-between rounded-xl border border-forest-950/8 bg-sand-50/70 px-4 py-3 text-sm">
              <span className="text-ink-500">
                {nightsText(stayNights)} · pay at hotel
              </span>
              <b className="font-display text-lg text-forest-950">
                {bdt(total)}
              </b>
            </div>
          )}

          {err.form && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {err.form}
            </p>
          )}
        </div>

      <div className="flex justify-end gap-2 border-t border-forest-950/10 pt-4">
        <Link href="/admin/check-in-out" className="site-btn-ghost px-4">Cancel</Link>
        <Button type="submit" disabled={walkIn.isPending}>{walkIn.isPending ? "Checking in…" : "Check in walk-in"}</Button>
      </div>
    </form>
  );
}
