import { BedDouble, CalendarCheck, DoorOpen, LogIn, LogOut, Wallet } from "lucide-react";
import { StatCard } from "./StatCard";
import { Booking, Room, bdt, today } from "@/lib/api";

// Works out the 7 numbers and shows them as cards.
export function StatsGrid({ rooms, bookings }: { rooms: Room[]; bookings: Booking[] }) {
  const t = today();
  const notCancelled = bookings.filter(
    (b) => b.status !== "Cancelled" && b.status !== "No-show",
  );
  const stats = [
    { label: "Total rooms", value: rooms.length, icon: BedDouble },
    { label: "Available rooms", value: rooms.filter((r) => r.status === "Available").length, icon: DoorOpen },
    { label: "Occupied rooms", value: rooms.filter((r) => r.status === "Occupied").length, icon: BedDouble },
    { label: "Check-ins today", value: notCancelled.filter((b) => b.check_in === t).length, icon: LogIn },
    { label: "Check-outs today", value: notCancelled.filter((b) => b.check_out === t).length, icon: LogOut },
    { label: "Total bookings", value: bookings.length, icon: CalendarCheck },
    { label: "Total revenue", value: bdt(notCancelled.reduce((sum, b) => sum + b.total, 0)), icon: Wallet },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => (
        <StatCard key={s.label} {...s} />
      ))}
    </div>
  );
}
