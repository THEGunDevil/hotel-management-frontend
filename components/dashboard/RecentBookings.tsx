import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Booking, Room, bdt } from "@/lib/api";

// The 5 newest bookings.
export function RecentBookings({ bookings, rooms }: { bookings: Booking[]; rooms: Room[] }) {
  const roomNo = (id: string) => rooms.find((r) => r.id === id)?.number ?? "?";
  return (
    <Card className="lg:col-span-2">
      <CardHeader><CardTitle>Recent bookings</CardTitle></CardHeader>
      <CardContent>
        {bookings.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-500">No bookings yet. New bookings will show here.</p>
        ) : (
          <ul className="divide-y">
            {bookings.slice(0, 5).map((b) => (
              <li key={b.id} className="flex justify-between py-2 text-sm">
                <span>
                  <b>{b.guest}</b> · Room {roomNo(b.room_id)}
                  <br /><span className="text-stone-500">{b.check_in} to {b.check_out}</span>
                </span>
                <span className="text-right">
                  {bdt(b.total)}
                  <br /><span className="text-stone-500">{b.status} · {b.payment_plan}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}