"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { ErrorState, LoadingBlock } from "@/components/admin/States";
import { bdt } from "@/lib/api";
import { useCalendar } from "@/lib/queries";

const DAYS = 14;

function iso(d: Date) {
  return d.toLocaleDateString("en-CA");
}

function addDays(date: string, n: number) {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + n);
  return iso(d);
}

function dayLabel(date: string) {
  const d = new Date(`${date}T00:00:00`);
  return {
    weekday: d.toLocaleDateString("en-GB", { weekday: "short" }),
    day: d.toLocaleDateString("en-GB", { day: "numeric" }),
    month: d.toLocaleDateString("en-GB", { month: "short" }),
  };
}

const STATUS_COLORS: Record<string, string> = {
  Pending: "border-amber-300 bg-amber-50 text-amber-900",
  Confirmed: "border-forest-300 bg-forest-50 text-forest-900",
  "Checked-in": "border-sky-300 bg-sky-50 text-sky-900",
  Completed: "border-stone-300 bg-stone-100 text-stone-700",
  Cancelled: "border-red-200 bg-red-50 text-red-700 line-through",
  "No-show": "border-red-200 bg-red-50 text-red-700 line-through",
};

export default function CalendarPage() {
  const [today, setToday] = useState("");
  const [start, setStart] = useState("");
  useEffect(() => {
    const t = iso(new Date());
    setToday(t);
    setStart(t);
  }, []);
  const end = start ? addDays(start, DAYS - 1) : "";
  const cal = useCalendar(start, end);

  const days = useMemo(
    () => (start ? Array.from({ length: DAYS }, (_, i) => addDays(start, i)) : []),
    [start],
  );

  const rooms = cal.data?.rooms ?? [];
  const bookings = cal.data?.bookings ?? [];

  const bookingFor = (roomId: string, day: string) =>
    bookings.filter(
      (b) =>
        b.room_id === roomId &&
        b.check_in.slice(0, 10) <= day &&
        day < b.check_out.slice(0, 10),
    );

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Front desk"
        title="Calendar"
        description="Room availability across the next two weeks. Coloured blocks show bookings."
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => setStart((s) => addDays(s, -DAYS))}
              aria-label="Previous two weeks"
            >
              <ChevronLeft className="size-4" />
              Earlier
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => setStart(iso(new Date()))}
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => setStart((s) => addDays(s, DAYS))}
              aria-label="Next two weeks"
            >
              Later
              <ChevronRight className="size-4" />
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-500">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" />
          {start} → {end}
        </span>
        {["Pending", "Confirmed", "Checked-in"].map((s) => (
          <StatusBadge key={s} status={s} />
        ))}
      </div>

      {cal.error ? (
        <ErrorState onRetry={() => cal.refetch()} />
      ) : !start || cal.isLoading ? (
        <div className="admin-surface">
          <LoadingBlock label="Loading calendar…" />
        </div>
      ) : rooms.length === 0 ? (
        <div className="admin-surface px-6 py-12 text-center text-sm text-ink-500">
          Add rooms to see the calendar.
        </div>
      ) : (
        <div className="admin-surface overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-forest-950/8">
                <th className="sticky left-0 z-10 bg-white px-3 py-2 text-left font-semibold text-ink-500">
                  Room
                </th>
                {days.map((d) => {
                  const l = dayLabel(d);
                  const isToday = d === today;
                  return (
                    <th
                      key={d}
                      className={`min-w-[74px] border-l border-forest-950/5 px-1.5 py-2 text-center font-semibold ${
                        isToday ? "bg-gold-50 text-forest-950" : "text-ink-500"
                      }`}
                    >
                      <div className="text-[0.62rem] uppercase">{l.weekday}</div>
                      <div className="text-sm font-bold">{l.day}</div>
                      <div className="text-[0.62rem]">{l.month}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id} className="border-b border-forest-950/6 last:border-0">
                  <th className="sticky left-0 z-10 bg-white px-3 py-2 text-left align-top">
                    <p className="font-bold text-forest-950">Room {r.number}</p>
                    <p className="text-[0.68rem] font-normal text-ink-500">
                      {r.type} · {bdt(r.price)}
                    </p>
                  </th>
                  {days.map((d) => {
                    const list = bookingFor(r.id, d);
                    const isToday = d === today;
                    return (
                      <td
                        key={d}
                        className={`border-l border-forest-950/5 p-1 align-top ${
                          isToday ? "bg-gold-50/50" : ""
                        }`}
                      >
                        {list.length === 0 ? (
                          <span className="block py-2 text-center text-ink-500/30">
                            ·
                          </span>
                        ) : (
                          <div className="space-y-1">
                            {list.map((b) => (
                              <div
                                key={b.id}
                                title={`${b.user_name} · ${b.booking_reference} · ${b.check_in.slice(0, 10)} → ${b.check_out.slice(0, 10)}`}
                                className={`rounded-md border px-1.5 py-1 text-[0.66rem] leading-tight font-semibold ${
                                  STATUS_COLORS[b.status] ??
                                  "border-forest-200 bg-forest-50 text-forest-900"
                                }`}
                              >
                                <span className="block truncate">
                                  {b.user_name || b.phone}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile/compact list of bookings in range */}
      <section className="admin-surface overflow-hidden">
        <div className="flex items-center gap-2 border-b border-forest-950/8 px-5 py-3.5 text-sm font-bold text-forest-950">
          <Clock className="size-4 text-forest-700" />
          Bookings in this period
          <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[0.68rem] font-bold text-ink-500">
            {bookings.length}
          </span>
        </div>
        {bookings.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-ink-500">
            No bookings in this period.
          </p>
        ) : (
          <ul className="divide-y divide-forest-950/6">
            {bookings.slice(0, 20).map((b) => (
              <li
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-forest-950">
                    {b.user_name || "Guest"} · Room {b.room_number || "?"}
                  </p>
                  <p className="text-xs text-ink-500">
                    {b.check_in.slice(0, 10)} → {b.check_out.slice(0, 10)} ·{" "}
                    {b.booking_reference}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
