"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Calendar,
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
  const [chosen, setChosen] = useState({
    checkIn: "",
    checkOut: "",
    guests: 1,
  });
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [pick, setPick] = useState<Room | null>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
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
  const roomTypes = [
    "All",
    ...Array.from(new Set(freeRooms.map((r) => r.type))),
  ];
  const results =
    typeFilter === "All"
      ? freeRooms
      : freeRooms.filter((r) => r.type === typeFilter);

  const stayNights = valid ? nights(s.checkIn, s.checkOut) : 1;
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      {/* Hero & Live Availability Search */}
      <section className="relative overflow-hidden border-b border-emerald-950/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 px-4 py-12 text-white md:px-10 md:py-16">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-12 size-80 rounded-full bg-emerald-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-emerald-950/70 px-3.5 py-1 text-xs font-medium text-amber-300 backdrop-blur-xs">
            <Sparkles className="size-3.5" />
            Direct Booking · No Hidden Fees
          </span>

          <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
            A quiet stay by the{" "}
            <span className="text-amber-300">river in Brahmanbaria</span>
          </h1>

          <p className="mt-3 max-w-xl text-base leading-relaxed text-emerald-100/90">
            Clean rooms, hot water, and home-style breakfast. Pick your dates
            and confirm online with an advance deposit or pay at the hotel.
          </p>

          {/* Search Bar */}
          <div className="mt-8 max-w-5xl rounded-2xl border border-stone-200/90 bg-white/95 p-4 text-stone-900 shadow-2xl ring-1 ring-black/5 backdrop-blur-xs sm:p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.75fr_auto] lg:items-end lg:gap-0 lg:divide-x lg:divide-stone-200/80">
              <div className="space-y-1.5 lg:pr-4">
                <Label className="justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    <Calendar className="size-3.5 text-emerald-800" />
                    Check-in
                  </span>
                  <span className="text-xs">
                    MM-DD-YYYY
                  </span>
                </Label>
                <Input
                  type="date"
                  min={mounted ? today() : undefined}
                  value={s.checkIn}
                  onChange={(e) => setChosen({ ...s, checkIn: e.target.value })}
                  className="h-11 rounded-xl border-stone-300 bg-stone-50/80 font-medium shadow-2xs transition-colors focus-visible:border-emerald-800 focus-visible:bg-white focus-visible:ring-emerald-800"
                />
              </div>

              <div className="space-y-1.5 lg:px-4">
                <Label className="justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    <Calendar className="size-3.5 text-emerald-800" />
                    Check-out
                  </span>
                  <span className="text-xs">
                    MM-DD-YYYY
                  </span>
                </Label>
                <Input
                  type="date"
                  min={s.checkIn || undefined}
                  value={s.checkOut}
                  onChange={(e) =>
                    setChosen({ ...s, checkOut: e.target.value })
                  }
                  className="h-11 rounded-xl border-stone-300 bg-stone-50/80 font-medium shadow-2xs transition-colors focus-visible:border-emerald-800 focus-visible:bg-white focus-visible:ring-emerald-800"
                />
              </div>

              <div className="space-y-1.5 lg:px-4">
                <Label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  <Users className="size-3.5 text-emerald-800" />
                  Guests
                </Label>
                <Input
                  type="number"
                  min={1}
                  max={6}
                  value={s.guests}
                  onChange={(e) =>
                    setChosen({
                      ...s,
                      guests: Math.max(1, +e.target.value || 1),
                    })
                  }
                  className="h-11 rounded-xl border-stone-300 bg-stone-50/80 font-medium shadow-2xs transition-colors focus-visible:border-emerald-800 focus-visible:bg-white focus-visible:ring-emerald-800"
                />
              </div>

              <div className="flex items-end lg:pl-4">
                <a href="#rooms" className="w-full lg:w-auto">
                  <Button className="h-11 w-full whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 px-6 font-semibold text-white shadow-md transition-all hover:from-emerald-900 hover:to-teal-800 hover:shadow-lg">
                    See{" "}
                    {valid && !rooms.isLoading
                      ? `${freeRooms.length} available`
                      : "rooms"}
                  </Button>
                </a>
              </div>
            </div>
          </div>

          {/* Quick Trust Badges */}
          <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium text-emerald-100">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-xs">
              <Coffee className="size-3.5 text-amber-300" />
              Complimentary breakfast included
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-xs">
              <Wifi className="size-3.5 text-amber-300" />
              High-speed Wi-Fi in all rooms
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-xs">
              <ShieldCheck className="size-3.5 text-amber-300" />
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
                  Try selecting different dates, fewer guests, or resetting the
                  room type filter.
                </p>
                {typeFilter !== "All" && (
                  <Button
                    variant="outline"
                    onClick={() => setTypeFilter("All")}
                  >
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
                          {bdt(r.price * stayNights)} total (
                          {nightsText(stayNights)})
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
