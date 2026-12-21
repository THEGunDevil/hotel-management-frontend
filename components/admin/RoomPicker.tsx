"use client";

import { validStay } from "@/lib/validation";
import { useEffect } from "react";
import { useAvailableRooms } from "@/lib/queries";
import { bdt, nights, nightsText, type Room } from "@/lib/api";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function RoomPicker({
  checkIn,
  checkOut,
  guests,
  value,
  onChange,
  id = "room-picker",
}: {
  checkIn: string;
  checkOut: string;
  guests: number;
  value: string;
  onChange: (room: Room | null) => void;
  id?: string;
}) {
  const stayNights = nights(checkIn, checkOut);
  const valid = validStay(checkIn, checkOut);
  const available = useAvailableRooms(
    { check_in: checkIn, check_out: checkOut, guests: Math.max(1, guests) },
    valid,
  );
  const rooms = available.data ?? [];
  const chosen = rooms.find((r) => r.id === value);

  // Keep the selected room in sync when the list loads or the dates change.
  useEffect(() => {
    if (!value) return;
    const found = rooms.find((r) => r.id === value);
    if (found) onChange(found);
    if (!found && available.isSuccess && !available.isFetching) onChange(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, rooms, available.isFetching, available.isSuccess]);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-semibold text-ink-700">
        Available room
      </Label>
      <Select
        value={value}
        items={rooms.map((r) => ({
          value: r.id,
          label: `Room ${r.number} · ${r.type} · ${bdt(r.price)}`,
        }))}
        onValueChange={(v) => {
          onChange(rooms.find((r) => r.id === v) ?? null);
        }}
        disabled={!valid || available.isFetching}
      >
        <SelectTrigger id={id}>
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
      {!available.isFetching && valid && !rooms.length && !available.isError && (
        <p className="text-xs text-ink-500">No rooms free for these dates.</p>
      )}
      {available.isError && (
        <p className="text-xs text-red-600">{available.error.message}</p>
      )}
      {chosen && valid && (
        <p className="text-xs text-ink-500">
          {nightsText(stayNights)} × {bdt(chosen.price)} ={" "}
          <b className="text-forest-950">{bdt(chosen.price * stayNights)}</b>
        </p>
      )}
    </div>
  );
}
