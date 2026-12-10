"use client";

import Link from "next/link";
import {
  ArrowRight,
  Car,
  Clock,
  Coffee,
  Compass,
  Droplets,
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
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      {/* Hero Banner */}
      <section className="bg-emerald-900 px-4 py-12 text-white md:px-10">
        <div className="mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/60 px-3 py-1 text-xs font-medium text-amber-300">
            <Sparkles className="size-3.5" />
            Comforts & Local Surroundings
          </span>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold md:text-4xl">
            Hotel Amenities & Brahmanbaria Guide
          </h1>
          <p className="mt-2 max-w-xl text-emerald-100">
            Thoughtful everyday essentials inside the hotel, plus the cultural
            landmarks and riverfront spots within minutes of our front door.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-12 px-4 py-12 md:px-10">
        {/* Hotel Amenities Grid */}
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold">Included With Your Stay</h2>
            <p className="text-sm text-stone-600">
              Every room reservation includes full access to our guest
              facilities.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AMENITIES.map((item) => (
              <Card key={item.title} className="border-stone-200 bg-white">
                <CardContent className="space-y-2.5 pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-900">
                      <item.icon className="size-5" />
                    </div>
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="font-semibold text-stone-900">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-stone-600">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Dining & House Policies */}
        <section className="grid gap-5 md:grid-cols-2">
          <Card className="border-stone-200 bg-white">
            <CardContent className="space-y-3 pt-6">
              <div className="flex items-center gap-2 text-emerald-900">
                <Utensils className="size-5" />
                <h2 className="text-lg font-semibold">Riverside Dining Room</h2>
              </div>
              <p className="text-sm text-stone-600">
                Our ground-floor dining room prepares fresh homestyle Bengali
                meals using local river fish, seasonal vegetables, and
                Brahmanbaria dairy.
              </p>
              <ul className="space-y-1.5 border-t border-stone-100 pt-3 text-sm text-stone-700">
                <li className="flex justify-between">
                  <span className="text-stone-500">
                    Complimentary Breakfast
                  </span>
                  <b>7:30 am – 10:00 am</b>
                </li>
                <li className="flex justify-between">
                  <span className="text-stone-500">Lunch Service</span>
                  <b>12:30 pm – 3:00 pm</b>
                </li>
                <li className="flex justify-between">
                  <span className="text-stone-500">Dinner Service</span>
                  <b>7:30 pm – 10:00 pm</b>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-stone-200 bg-white">
            <CardContent className="space-y-3 pt-6">
              <div className="flex items-center gap-2 text-emerald-900">
                <Clock className="size-5" />
                <h2 className="text-lg font-semibold">
                  Check-In & House Guidelines
                </h2>
              </div>
              <p className="text-sm text-stone-600">
                Simple policies to keep the hotel quiet, safe, and comfortable
                for families and business travelers.
              </p>
              <ul className="space-y-1.5 border-t border-stone-100 pt-3 text-sm text-stone-700">
                <li className="flex justify-between">
                  <span className="text-stone-500">Standard Check-in</span>
                  <b>From 12:00 pm</b>
                </li>
                <li className="flex justify-between">
                  <span className="text-stone-500">Standard Check-out</span>
                  <b>By 11:00 am</b>
                </li>
                <li className="flex justify-between">
                  <span className="text-stone-500">ID Requirement</span>
                  <b>NID or Passport at check-in</b>
                </li>
              </ul>
            </CardContent>
          </Card>
        </section>

        {/* Local Brahmanbaria Guide */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Compass className="size-5 text-emerald-800" />
            <div>
              <h2 className="text-2xl font-semibold">Explore Brahmanbaria</h2>
              <p className="text-sm text-stone-600">
                Notable cultural sites and local spots near Station Road.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {ATTRACTIONS.map((spot) => (
              <Card key={spot.name} className="border-stone-200 bg-white">
                <CardContent className="space-y-2 pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                      {spot.category}
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-900">
                      {spot.distance}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-stone-900">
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
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-emerald-950 p-6 text-white sm:flex-row sm:items-center md:p-8">
          <div>
            <h3 className="text-xl font-semibold">Ready to book your stay?</h3>
            <p className="mt-1 text-sm text-emerald-200">
              Check real-time room availability and reserve in under a minute.
            </p>
          </div>
          <Link href="/">
            <Button className="bg-amber-500 font-medium text-emerald-950 hover:bg-amber-400">
              Browse Available Rooms
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </Link>
        </div>
      </main>


    </div>
  );
}
