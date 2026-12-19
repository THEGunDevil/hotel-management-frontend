import { Booking, Room, bdt } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";

// The 5 newest bookings.
export function RecentBookings({
  bookings,
  rooms,
}: {
  bookings: Booking[];
  rooms: Room[];
}) {
  const roomNo = (id: string) =>
    rooms.find((r) => r.id === id)?.number ?? "?";
  return (
    <section className="admin-surface overflow-hidden lg:col-span-2">
      <div className="border-b border-forest-950/8 px-5 py-4">
        <h2 className="text-sm font-bold text-forest-950">Recent bookings</h2>
      </div>
      <div className="p-5">
        {bookings.length === 0 ? (
          <p className="py-6 text-center text-sm text-ink-500">
            No bookings yet. New bookings will show here.
          </p>
        ) : (
          <ul className="divide-y divide-forest-950/6">
            {bookings.slice(0, 5).map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-forest-950">
                    {b.guest} · Room {roomNo(b.room_id)}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-500">
                    {b.check_in} → {b.check_out}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-semibold text-forest-950">
                    {bdt(b.total)}
                  </p>
                  <StatusBadge status={b.status} className="mt-1" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
