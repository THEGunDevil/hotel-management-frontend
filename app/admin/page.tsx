"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BedDouble,
  CalendarPlus,
  LogIn,
  LogOut,
  RefreshCw,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageState } from "@/components/Shell";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { getActivities, getBookings, getRooms } from "@/lib/api";

/* ------------------------------------------------------------------ */
/* EDIT HERE: map your API's booking/room fields to what this page    */
/* needs. Everything below reads only the normalized shapes.          */
/* ------------------------------------------------------------------ */

type Row = Record<string, unknown>;

type Stay = {
  id: string;
  guest: string;
  room: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  status: string; // confirmed | pending | checked_in | checked_out | cancelled
  due: number; // amount still unpaid
};

const text = (v: unknown) =>
  typeof v === "string" || typeof v === "number" ? String(v) : "";
const amount = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const first = (r: Row, keys: string[]) =>
  keys.map((k) => r[k]).find((v) => v !== undefined && v !== null);

function toStay(raw: unknown): Stay {
  const r = (raw ?? {}) as Row;
  const guest = (r.guest ?? r.user ?? {}) as Row;
  const room = (r.room ?? {}) as Row;
  const total = amount(first(r, ["total_amount", "total", "total_price"]));
  const paid = amount(first(r, ["paid_amount", "paid", "amount_paid"]));

  return {
    id: text(first(r, ["id", "booking_id"])),
    guest:
      text(
        first(r, ["guest_name", "user_name"]) ??
          first(guest, ["user_name", "name"]),
      ) || "Guest",
    room: text(
      first(r, ["room_number", "room_no"]) ??
        first(room, ["number", "room_number", "name"]),
    ),
    checkIn: text(first(r, ["check_in", "check_in_date", "checkIn"])).slice(
      0,
      10,
    ),
    checkOut: text(first(r, ["check_out", "check_out_date", "checkOut"])).slice(
      0,
      10,
    ),
    status: text(r.status).toLowerCase().replace(/[\s-]/g, "_"),
    due: Math.max(0, total - paid),
  };
}

const isUnavailable = (raw: unknown) =>
  ["maintenance", "out_of_order"].includes(
    text(((raw ?? {}) as Row).status)
      .toLowerCase()
      .replace(/[\s-]/g, "_"),
  );

/* ------------------------------------------------------------------ */

const ARRIVING = ["confirmed", "pending", "reserved"];

const money = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

function roomLabel(room: string) {
  return room ? `Room ${room}` : "Room not assigned";
}

function StayList({
  title,
  icon: Icon,
  items,
  empty,
  href,
  hrefLabel,
}: {
  title: string;
  icon: LucideIcon;
  items: Stay[];
  empty: string;
  href: string;
  hrefLabel: string;
}) {
  return (
    <Card className="rounded-2xl border-stone-200 bg-white shadow-xs">
      <CardContent className="space-y-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-semibold text-stone-900">
            <Icon className="size-4 text-emerald-800" />
            {title}
            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
              {items.length}
            </span>
          </h2>
          <Link
            href={href}
            className="text-sm font-medium text-emerald-900 underline decoration-emerald-900/30 underline-offset-4 hover:text-emerald-700"
          >
            {hrefLabel}
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="rounded-xl bg-stone-50 px-4 py-6 text-center text-sm text-stone-500">
            {empty}
          </p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {items.slice(0, 6).map((s) => (
              <li
                key={s.id || `${s.guest}-${s.room}`}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-stone-900">
                    {s.guest}
                  </p>
                  <p className="text-xs text-stone-500">{roomLabel(s.room)}</p>
                </div>
                {s.due > 0 && (
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                    {money.format(s.due)} due
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        {items.length > 6 && (
          <p className="text-xs text-stone-500">and {items.length - 6} more</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const activities = useQuery({
    queryKey: ["activities"],
    queryFn: getActivities,
  });

  // Set after mount so server and browser never disagree about "today".
  const [today, setToday] = useState("");
  const [heading, setHeading] = useState("");
  useEffect(() => {
    const now = new Date();
    setToday(now.toLocaleDateString("en-CA")); // YYYY-MM-DD, local time
    setHeading(
      new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(now),
    );
  }, []);

  const view = useMemo(() => {
    const stays = ((bookings.data as unknown[]) ?? []).map(toStay);
    const roomList = (rooms.data as unknown[]) ?? [];

    const arrivals = stays.filter(
      (s) => s.checkIn === today && ARRIVING.includes(s.status),
    );
    const departures = stays.filter(
      (s) => s.checkOut === today && s.status === "checked_in",
    );
    const inHouse = stays.filter((s) => s.status === "checked_in");
    const owing = stays
      .filter(
        (s) => ["checked_in", "checked_out"].includes(s.status) && s.due > 0,
      )
      .sort((a, b) => b.due - a.due);

    const sellable = roomList.filter((r) => !isUnavailable(r)).length;
    const occupancy = sellable
      ? Math.min(100, Math.round((inHouse.length / sellable) * 100))
      : 0;

    return {
      arrivals,
      departures,
      inHouse,
      owing,
      sellable,
      free: Math.max(0, sellable - inHouse.length),
      occupancy,
      totalDue: owing.reduce((sum, s) => sum + s.due, 0),
    };
  }, [bookings.data, rooms.data, today]);

  const refreshing =
    rooms.isFetching || bookings.isFetching || activities.isFetching;

  function refetchAll() {
    rooms.refetch();
    bookings.refetch();
    activities.refetch();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 md:text-3xl">
            Today at the hotel
          </h1>
          <p className="min-h-5 text-sm text-stone-600">{heading}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/bookings"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 text-white hover:bg-emerald-800"
          >
            <CalendarPlus className="size-4" />
            New booking
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={refetchAll}
            disabled={refreshing}
            className="h-10 rounded-xl border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
          >
            <RefreshCw
              className={`size-4 ${refreshing ? "animate-spin motion-reduce:animate-none" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      <PageState
        loading={!today || rooms.isLoading || bookings.isLoading}
        error={rooms.error || bookings.error}
        onRetry={refetchAll}
      >
        {/* Occupancy is the headline; the rest are supporting counts. */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="rounded-2xl border-emerald-950/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 text-white shadow-md lg:col-span-1">
            <CardContent className="space-y-4 p-6">
              <p className="flex items-center gap-2 text-sm text-emerald-100/85">
                <BedDouble className="size-4 text-amber-300" />
                Occupancy tonight
              </p>
              <p className="text-5xl font-bold tracking-tight">
                {view.occupancy}%
              </p>
              <div
                role="progressbar"
                aria-label="Occupancy"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={view.occupancy}
                className="h-2 overflow-hidden rounded-full bg-white/15"
              >
                <div
                  className="h-full rounded-full bg-amber-300"
                  style={{ width: `${view.occupancy}%` }}
                />
              </div>
              <p className="text-sm text-emerald-100/85">
                {view.inHouse.length} of {view.sellable} rooms occupied,{" "}
                {view.free} free
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
            {[
              {
                label: "Arriving today",
                value: view.arrivals.length,
                icon: LogIn,
              },
              {
                label: "Leaving today",
                value: view.departures.length,
                icon: LogOut,
              },
              {
                label: "Balances due",
                value: money.format(view.totalDue),
                icon: Wallet,
              },
            ].map(({ label, value, icon: Icon }) => (
              <Card
                key={label}
                className="rounded-2xl border-stone-200 bg-white shadow-xs"
              >
                <CardContent className="flex h-full flex-col justify-between gap-6 p-5">
                  <span className="grid size-9 place-items-center rounded-lg bg-emerald-50 text-emerald-800">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-2xl font-bold tracking-tight text-stone-900">
                      {value}
                    </p>
                    <p className="text-sm text-stone-600">{label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="min-w-0 space-y-4 lg:col-span-2">
            <StayList
              title="Arriving today"
              icon={LogIn}
              items={view.arrivals}
              empty="No arrivals today."
              href="/admin/check-in-out"
              hrefLabel="Check guests in"
            />
            <StayList
              title="Leaving today"
              icon={LogOut}
              items={view.departures}
              empty="No departures today."
              href="/admin/check-in-out"
              hrefLabel="Check guests out"
            />
          </div>

          <div className="min-w-0 space-y-4">
            <StayList
              title="Unpaid balances"
              icon={Wallet}
              items={view.owing}
              empty="Everyone is paid up."
              href="/admin/payments"
              hrefLabel="Record payment"
            />
            <RecentActivity
              activities={activities.data ?? []}
              loading={activities.isLoading}
            />
          </div>
        </div>
      </PageState>
    </div>
  );
}
