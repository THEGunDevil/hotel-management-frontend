"use client";

import Link from "next/link";
import {
  ArrowRight,
  Car,
  Clock,
  Coffee,
  Compass,
  Droplets,
  MapPin,
  ShieldCheck,
  Sparkles,
  Utensils,
  Wifi,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const AMENITIES = [
  {
    icon: Coffee,
    title: "Home-Style Breakfast",
    badge: "Included",
    desc: "Warm paratha, bhuna khichuri, farm eggs, seasonal fruit, and freshly brewed local tea served daily from 7:30 am to 10:00 am.",
  },
  {
    icon: Droplets,
    title: "24-Hour Hot & Cold Water",
    badge: "All Rooms",
    desc: "Dedicated geyser systems in every attached bathroom with fresh towels and essential toiletries.",
  },
  {
    icon: Wifi,
    title: "High-Speed Fiber Wi-Fi",
    badge: "Free",
    desc: "Floor-by-floor dual-band access points reliable enough for video calls and remote work.",
  },
  {
    icon: Zap,
    title: "Full Standby Generator",
    badge: "24/7 Power",
    desc: "Automatic instant switchover during grid outages so AC, fans, and lighting stay uninterrupted.",
  },
  {
    icon: Car,
    title: "Secure On-Site Parking",
    badge: "Free",
    desc: "Gated ground-floor parking for private cars and motorcycles under 24-hour CCTV monitoring.",
  },
  {
    icon: ShieldCheck,
    title: "Round-the-Clock Front Desk",
    badge: "24/7 Staff",
    desc: "Late-night check-in support, luggage storage, and local rickshaw or CNG arrangement on request.",
  },
];

const ATTRACTIONS = [
  {
    name: "Rabindra Kachari Bari",
    distance: "1.8 km · ~6 min by rickshaw",
    category: "Heritage & Museum",
    desc: "The historic zamindar estate and museum where Rabindranath Tagore stayed and composed several celebrated works.",
  },
  {
    name: "Brahmanbaria River Ghat",
    distance: "650 m · ~8 min walk",
    category: "Riverside Walk",
    desc: "A peaceful evening stroll along the river watching traditional wooden cargo boats and sunset over the water.",
  },
  {
    name: "Brahmanbaria Handloom Haat",
    distance: "2.4 km · ~10 min drive",
    category: "Local Culture & Craft",
    desc: "One of Sirajganj's most famous traditional weaving markets, known for authentic handloom sarees and fabrics.",
  },
  {
    name: "Baghabari River Port & Dairy Hub",
    distance: "6.5 km · ~15 min drive",
    category: "Day Trip",
    desc: "Historic river port and the heartland of Brahmanbaria's famous dairy and sweetmeat (doi & chomchom) makers.",
  },
];

export default function AmenitiesPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-stone-50 text-stone-900">
      {/* Subtle Dot Grid & Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(#a8a29e 0.75px, transparent 0.75px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-28 top-32 size-96 rounded-full bg-amber-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-28 bottom-24 size-96 rounded-full bg-emerald-800/10 blur-3xl"
      />

      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-emerald-950/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 px-4 py-12 text-white md:px-10 md:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none -right-20 -top-20 absolute size-72 rounded-full bg-amber-300/15 blur-3xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 160"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full text-emerald-200/10"
        >
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            d="M0,105 C260,55 520,145 780,95 C960,60 1100,85 1200,100"
          />
        </svg>

        <div className="relative mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-emerald-950/70 px-3.5 py-1 text-xs font-medium text-amber-300 backdrop-blur-xs">
            <Sparkles className="size-3.5" />
            Comforts &amp; Local Surroundings
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
            Hotel Amenities &amp;{" "}
            <span className="text-amber-300">Brahmanbaria Guide</span>
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-emerald-100/90">
            Thoughtful everyday essentials inside Padma Riverside Hotel, plus
            cultural landmarks and riverfront spots within minutes of our front
            door.
          </p>
        </div>
      </section>

      <main className="relative mx-auto w-full max-w-6xl flex-1 space-y-12 px-4 py-12 md:px-10">
        {/* Hotel Amenities Grid */}
        <section className="space-y-5">
          <div className="border-b border-stone-200 pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Guest Facilities
            </span>
            <h2 className="mt-0.5 text-2xl font-bold tracking-tight text-stone-900">
              Included With Your Stay
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Every room reservation includes full access to our everyday
              comforts and support.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AMENITIES.map((item) => (
              <Card
                key={item.title}
                className="group rounded-2xl border-stone-200/90 bg-white/95 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-900/25 hover:shadow-md"
              >
                <CardContent className="space-y-3 p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-900 transition-colors group-hover:bg-emerald-900 group-hover:text-amber-300">
                      <item.icon className="size-5" />
                    </div>
                    <span className="rounded-full bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-900 ring-1 ring-inset ring-emerald-800/15">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-600">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Dining & House Policies */}
        <section className="grid gap-6 md:grid-cols-2">
          <Card className="rounded-2xl border-stone-200/90 bg-white/95 shadow-2xs">
            <CardContent className="space-y-4 p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-emerald-900">
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50">
                  <Utensils className="size-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    Food &amp; Refreshments
                  </span>
                  <h2 className="text-lg font-bold text-stone-900">
                    Riverside Dining Room
                  </h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-stone-600">
                Our ground-floor dining room prepares fresh homestyle Bengali
                meals using local river fish, seasonal vegetables, and
                Brahmanbaria dairy.
              </p>
              <ul className="divide-y divide-stone-100 rounded-xl border border-stone-100 bg-stone-50/70 px-4 text-sm text-stone-700">
                <li className="flex items-center justify-between py-2.5">
                  <span className="text-stone-600">Complimentary Breakfast</span>
                  <b className="font-semibold text-stone-900">
                    7:30 am – 10:00 am
                  </b>
                </li>
                <li className="flex items-center justify-between py-2.5">
                  <span className="text-stone-600">Lunch Service</span>
                  <b className="font-semibold text-stone-900">
                    12:30 pm – 3:00 pm
                  </b>
                </li>
                <li className="flex items-center justify-between py-2.5">
                  <span className="text-stone-600">Dinner Service</span>
                  <b className="font-semibold text-stone-900">
                    7:30 pm – 10:00 pm
                  </b>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-stone-200/90 bg-white/95 shadow-2xs">
            <CardContent className="space-y-4 p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-emerald-900">
                <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <Clock className="size-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    Arrival &amp; Stay Rules
                  </span>
                  <h2 className="text-lg font-bold text-stone-900">
                    Check-In &amp; House Guidelines
                  </h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-stone-600">
                Simple policies to keep the hotel quiet, safe, and comfortable
                for families and business travelers.
              </p>
              <ul className="divide-y divide-stone-100 rounded-xl border border-stone-100 bg-stone-50/70 px-4 text-sm text-stone-700">
                <li className="flex items-center justify-between py-2.5">
                  <span className="text-stone-600">Standard Check-in</span>
                  <b className="font-semibold text-stone-900">From 12:00 pm</b>
                </li>
                <li className="flex items-center justify-between py-2.5">
                  <span className="text-stone-600">Standard Check-out</span>
                  <b className="font-semibold text-stone-900">By 11:00 am</b>
                </li>
                <li className="flex items-center justify-between py-2.5">
                  <span className="text-stone-600">ID Requirement</span>
                  <b className="font-semibold text-stone-900">
                    NID or Passport at check-in
                  </b>
                </li>
              </ul>
            </CardContent>
          </Card>
        </section>

        {/* Local Brahmanbaria Guide */}
        <section className="space-y-5">
          <div className="flex items-center gap-3 border-b border-stone-200 pb-4">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-900 text-amber-300">
              <Compass className="size-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                Explore Brahmanbaria
              </h2>
              <p className="text-sm text-stone-600">
                Notable cultural sites and local spots near Station Road.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {ATTRACTIONS.map((spot) => (
              <Card
                key={spot.name}
                className="rounded-2xl border-stone-200/90 bg-white/95 shadow-2xs transition-all duration-200 hover:border-emerald-900/25 hover:shadow-md"
              >
                <CardContent className="space-y-2.5 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
                      <MapPin className="size-3.5" />
                      {spot.category}
                    </span>
                    <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                      {spot.distance}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-stone-900">
                    {spot.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-600">
                    {spot.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-3xl border border-emerald-950/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 p-6 text-white shadow-xl sm:flex-row sm:items-center md:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none -right-12 -top-12 absolute size-52 rounded-full bg-amber-300/15 blur-2xl"
          />
          <div className="relative">
            <h3 className="text-xl font-bold tracking-tight">
              Ready to book your stay?
            </h3>
            <p className="mt-1 text-sm text-emerald-100/90">
              Check real-time room availability and reserve in under a minute.
            </p>
          </div>
          <Link href="/" className="relative shrink-0">
            <Button className="h-11 rounded-xl bg-amber-400 px-5 font-semibold text-emerald-950 shadow-sm transition-all hover:bg-amber-300">
              Browse Available Rooms
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}