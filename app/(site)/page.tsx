"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarCheck,
  Coffee,
  Compass,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageState } from "@/components/Shell";
import { ReserveDialog } from "@/components/ReserveDialog";
import {
  Room,
  bdt,
  getAvailableRooms,
  nights,
  nightsText,
  today,
  tomorrow,
} from "@/lib/api";

export default function Home() {
  const qc = useQueryClient();
  const [chosen, setChosen] = useState({ checkIn: "", checkOut: "", guests: 1 });
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [pick, setPick] = useState<Room | null>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const s = {
    checkIn: mounted ? chosen.checkIn || today() : "",
    checkOut: mounted ? chosen.checkOut || tomorrow() : "",
    guests: chosen.guests,
  };

  const valid = Boolean(s.checkIn && s.checkOut && s.checkOut > s.checkIn);

  const rooms = useQuery({
    queryKey: ["available-rooms", s.checkIn, s.checkOut, s.guests],
    queryFn: () =>
      getAvailableRooms({
        checkIn: s.checkIn,
        checkOut: s.checkOut,
        guests: s.guests,
      }),
    enabled: valid,
  });

  const freeRooms = rooms.data ?? [];
  const roomTypes = ["All", ...Array.from(new Set(freeRooms.map((r) => r.type)))];
  const results =
    typeFilter === "All"
      ? freeRooms
      : freeRooms.filter((r) => r.type === typeFilter);

  const stayNights = valid ? nights(s.checkIn, s.checkOut) : 1;
console.log(rooms.data)
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      {/* Hero & Live Availability Search */}
      <section className="bg-emerald-900 px-4 py-12 text-white md:px-10 md:py-16">
        <div className="mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/60 px-3 py-1 text-xs font-medium text-amber-300">
            <Sparkles className="size-3.5" />
            Direct Booking · No Hidden Fees
          </span>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight md:text-5xl">
            A quiet stay by the river in Brahmanbaria
          </h1>
          <p className="mt-3 max-w-xl text-base text-emerald-100">
            Clean rooms, hot water, and home-style breakfast. Pick your dates and
            confirm online with an advance deposit or pay at the hotel.
          </p>

          {/* Search Bar */}
          <div className="mt-7 grid max-w-4xl gap-3 rounded-xl bg-white p-4 text-stone-900 shadow-xl sm:grid-cols-4">
            <div className="space-y-1">
              <Label className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Check-in
              </Label>
              <Input
                type="date"
                min={mounted ? today() : undefined}
                value={s.checkIn}
                onChange={(e) => setChosen({ ...s, checkIn: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Check-out
              </Label>
              <Input
                type="date"
                min={s.checkIn || undefined}
                value={s.checkOut}
                onChange={(e) => setChosen({ ...s, checkOut: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Guests
              </Label>
              <Input
                type="number"
                min={1}
                max={6}
                value={s.guests}
                onChange={(e) =>
                  setChosen({ ...s, guests: Math.max(1, +e.target.value || 1) })
                }
              />
            </div>
            <div className="flex items-end">
              <a href="#rooms" className="w-full">
                <Button className="w-full bg-emerald-900 hover:bg-emerald-800">
                  See {valid && !rooms.isLoading ? `${freeRooms.length} available` : "rooms"}
                </Button>
              </a>
            </div>
          </div>

          {/* Quick Trust Badges */}
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-emerald-200">
            <span className="flex items-center gap-1.5">
              <Coffee className="size-4 text-amber-300" />
              Complimentary breakfast included
            </span>
            <span className="flex items-center gap-1.5">
              <Wifi className="size-4 text-amber-300" />
              High-speed Wi-Fi in all rooms
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-amber-300" />
              24/7 generator backup &amp; front desk
            </span>
          </div>
        </div>
      </section>

      {/* Main Rooms Listing */}
      <main
        id="rooms"
        className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-12 md:px-10"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold">
              {valid
                ? `Rooms free from ${s.checkIn} to ${s.checkOut}`
                : "Available Rooms"}
            </h2>
            {valid && (
              <p className="text-sm text-stone-600">
                Showing stays for {nightsText(stayNights)} · {s.guests}{" "}
                {s.guests === 1 ? "guest" : "guests"}
              </p>
            )}
          </div>

          {valid && freeRooms.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {roomTypes.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    typeFilter === t
                      ? "bg-emerald-900 text-white"
                      : "border border-stone-200 bg-white text-stone-700 hover:border-stone-300"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        {mounted && !valid && (
          <p className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            Check-out must be after check-in.
          </p>
        )}

        <PageState loading={valid && rooms.isLoading} error={rooms.error}>
          {valid && results.length === 0 ? (
            <Card>
              <CardContent className="space-y-3 py-12 text-center">
                <CalendarCheck className="mx-auto size-8 text-stone-400" />
                <p className="font-medium text-stone-800">
                  No rooms match these dates or filters
                </p>
                <p className="text-sm text-stone-600">
                  Try selecting different dates, fewer guests, or resetting the room
                  type filter.
                </p>
                {typeFilter !== "All" && (
                  <Button variant="outline" onClick={() => setTypeFilter("All")}>
                    Show all room types
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((r) => (
                <Card
                  key={r.id}
                  className="flex flex-col justify-between overflow-hidden pt-0 transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="relative">
                      <Image
                        src={r.image}
                        alt={`${r.type} room`}
                        width={600}
                        height={400}
                        className="h-48 w-full bg-stone-200 object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-md bg-emerald-950/85 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                        Room {r.number}
                      </span>
                    </div>
                    <CardContent className="space-y-2 pt-4">
                      <div className="flex items-center justify-between">
                        <b className="text-base">{r.type} room</b>
                        <span className="flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                          <Users className="size-3.5" />
                          Up to {r.capacity}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-stone-600">
                        {r.description}
                      </p>
                    </CardContent>
                  </div>

                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between border-t border-stone-100 pt-3">
                      <span>
                        <b className="text-base">{bdt(r.price)}</b>{" "}
                        <span className="text-xs text-stone-500">/ night</span>
                        <br />
                        <span className="text-xs font-medium text-emerald-800">
                          {bdt(r.price * stayNights)} total ({nightsText(stayNights)})
                        </span>
                      </span>
                      <Button
                        className="bg-emerald-900 hover:bg-emerald-800"
                        onClick={() => setPick(r)}
                      >
                        Book now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </PageState>

        {/* Local Brahmanbaria & Guest Account Banner */}
        <section className="mt-10 grid gap-4 pt-6 md:grid-cols-2">
          <Card className="border-stone-200 bg-white">
            <CardContent className="flex h-full flex-col justify-between gap-4 pt-6">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  <Compass className="size-4" />
                  Explore Brahmanbaria
                </span>
                <h3 className="text-lg font-semibold">
                  Minutes from Rabindra Kachari Bari &amp; River Ghat
                </h3>
                <p className="text-sm text-stone-600">
                  Discover local handloom markets, morning boat rides, and our
                  in-house Bengali dining room.
                </p>
              </div>
              <div>
                <Link
                  href="/amenities"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-900 hover:underline"
                >
                  View amenities &amp; local guide
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="border-emerald-900 bg-emerald-950 text-white">
            <CardContent className="flex h-full flex-col justify-between gap-4 pt-6">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Frequent Guest?
                </span>
                <h3 className="text-lg font-semibold">
                  Manage reservations &amp; check out faster
                </h3>
                <p className="text-sm text-emerald-200">
                  Create a free guest account or look up an existing reservation
                  using your phone number.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/auth/register">
                  <Button
                    size="sm"
                    className="bg-amber-500 text-emerald-950 hover:bg-amber-400"
                  >
                    Create account
                  </Button>
                </Link>
                <Link href="/my-bookings">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-emerald-700 bg-transparent text-white hover:bg-emerald-900"
                  >
                    Look up booking
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      {pick && (
        <ReserveDialog
          room={pick}
          checkIn={s.checkIn}
          checkOut={s.checkOut}
          onClose={() => {
            setPick(null);
            qc.invalidateQueries({ queryKey: ["available-rooms"] });
          }}
        />
      )}
    </div>
  );
}