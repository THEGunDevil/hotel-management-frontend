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
import { PublicPageHero } from "@/components/PublicPageHero";
import { useSiteSettings } from "@/lib/queries";
import { DEFAULT_SITE_SETTINGS, formatTime12 } from "@/lib/siteSettings";
import type { PublicSettings } from "@/lib/api";
import { useSyncExternalStore } from "react";

const AMENITIES = [
  {
    icon: Coffee,
    title: "Home-style breakfast",
    badge: "Included",
    desc: "Warm paratha, bhuna khichuri, farm eggs, seasonal fruit and freshly brewed local tea, served daily from 7:30 am to 10:00 am.",
  },
  {
    icon: Droplets,
    title: "24-hour hot & cold water",
    badge: "All rooms",
    desc: "Dedicated geysers in every attached bathroom, with fresh towels and essential toiletries.",
  },
  {
    icon: Wifi,
    title: "High-speed fibre Wi-Fi",
    badge: "Free",
    desc: "Floor-by-floor dual-band access points, reliable enough for video calls and remote work.",
  },
  {
    icon: Zap,
    title: "Full standby generator",
    badge: "24/7 power",
    desc: "Automatic instant switchover during grid outages so the AC, fans and lights stay on.",
  },
  {
    icon: Car,
    title: "Secure on-site parking",
    badge: "Free",
    desc: "Gated ground-floor parking for private cars and motorcycles under 24-hour CCTV.",
  },
  {
    icon: ShieldCheck,
    title: "Round-the-clock front desk",
    badge: "24/7 staff",
    desc: "Late-night check-in support, luggage storage, and local rickshaw or CNG arrangements on request.",
  },
];

const ATTRACTIONS = [
  {
    name: "Rabindra Kachari Bari",
    distance: "1.8 km · ~6 min by rickshaw",
    category: "Heritage & museum",
    desc: "The historic zamindar estate and museum where Rabindranath Tagore stayed and composed several celebrated works.",
  },
  {
    name: "Brahmanbaria River Ghat",
    distance: "650 m · ~8 min walk",
    category: "Riverside walk",
    desc: "A peaceful evening stroll along the river, watching traditional wooden cargo boats and the sunset over the water.",
  },
  {
    name: "Brahmanbaria Handloom Haat",
    distance: "2.4 km · ~10 min drive",
    category: "Local culture & craft",
    desc: "One of the region's best traditional weaving markets, known for authentic handloom sarees and fabrics.",
  },
  {
    name: "Baghabari River Port & Dairy Hub",
    distance: "6.5 km · ~15 min drive",
    category: "Day trip",
    desc: "A historic river port and the heartland of the area's famous dairy and sweetmeat makers — perfect for doi and chomchom.",
  },
];

export function AmenitiesContent({
  initialSettings,
}: {
  initialSettings?: PublicSettings;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const fetched = useSiteSettings();
  const site = mounted
    ? fetched
    : (initialSettings ?? DEFAULT_SITE_SETTINGS);

  return (
    <div className="flex min-h-screen flex-col bg-cream-50 text-forest-950">
      <PublicPageHero
        eyebrow="Amenities & local guide"
        title={
          <>
            Everything for an easy stay near{" "}
            <span className="text-gold-400">{site.location_label}.</span>
          </>
        }
        description={`Thoughtful everyday essentials inside ${site.hotel_name}, plus landmarks and riverfront spots within minutes of our front door.`}
      />

      <main className="site-container flex-1 space-y-16 py-14 sm:space-y-20 sm:py-20">
        {/* Facilities */}
        <section>
          <div className="max-w-xl">
            <span className="site-eyebrow">
              <Sparkles className="size-4" />
              Guest facilities
            </span>
            <h2 className="site-title mt-3">Included with your stay.</h2>
            <p className="site-copy mt-3">
              Every room reservation includes full access to these comforts and
              support, with no extra charges at the desk.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AMENITIES.map(({ icon: Icon, title, badge, desc }) => (
              <article
                key={title}
                className="group rounded-2xl border border-forest-950/8 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-950/20 hover:shadow-[0_24px_50px_-34px_rgba(8,37,28,0.4)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-forest-50 text-forest-700 transition-colors group-hover:bg-forest-800 group-hover:text-gold-400">
                    <Icon className="size-5" />
                  </span>
                  <span className="rounded-full bg-cream-100 px-3 py-1 text-[0.68rem] font-bold tracking-wide text-clay-600 uppercase">
                    {badge}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-forest-950">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-ink-500">{desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Dining & policies */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="site-card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-forest-900 text-gold-400">
                <Utensils className="size-5" />
              </span>
              <div>
                <span className="text-[0.68rem] font-bold tracking-[0.18em] text-clay-600 uppercase">
                  Food & refreshments
                </span>
                <h2 className="font-display text-2xl font-semibold text-forest-950">
                  The dining room
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-ink-500">
              Our ground-floor dining room prepares fresh homestyle Bengali meals
              using local river fish, seasonal vegetables and fresh dairy.
            </p>
            <ul className="mt-5 divide-y divide-forest-950/8 rounded-xl border border-forest-950/8 bg-cream-50/70 px-4 text-sm">
              {[
                ["Complimentary breakfast", "7:30 am – 10:00 am"],
                ["Lunch service", "12:30 pm – 3:00 pm"],
                ["Dinner service", "7:30 pm – 10:00 pm"],
              ].map(([label, time]) => (
                <li
                  key={label}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <span className="text-ink-500">{label}</span>
                  <b className="font-semibold text-forest-950">{time}</b>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-cream-100 text-clay-600">
                <Clock className="size-5" />
              </span>
              <div>
                <span className="text-[0.68rem] font-bold tracking-[0.18em] text-clay-600 uppercase">
                  Arrival & stay rules
                </span>
                <h2 className="font-display text-2xl font-semibold text-forest-950">
                  Check-in & house guidelines
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-ink-500">
              Simple policies that keep the hotel quiet, safe and comfortable for
              families and business travellers.
            </p>
            <ul className="mt-5 divide-y divide-forest-950/8 rounded-xl border border-forest-950/8 bg-cream-50/70 px-4 text-sm">
              {[
                ["Standard check-in", `From ${formatTime12(site.check_in_time)}`],
                ["Standard check-out", `By ${formatTime12(site.check_out_time)}`],
                ...site.policies.map((policy) => ["House rule", policy]),
              ].map(([label, value]) => (
                <li
                  key={`${label}-${value}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <span className="text-ink-500">{label}</span>
                  <b className="text-right font-semibold text-forest-950">
                    {value}
                  </b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Local guide */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <span className="site-eyebrow">
                <Compass className="size-4" />
                Local guide
              </span>
              <h2 className="site-title mt-3">Explore the area.</h2>
              <p className="site-copy mt-3">
                Notable cultural sites and local spots near {site.location_label},
                all easy to reach from the hotel.
              </p>
            </div>
            <Link
              href="/about#contact"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 underline decoration-forest-800/30 underline-offset-4 hover:text-forest-600"
            >
              Ask the front desk
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {ATTRACTIONS.map((spot) => (
              <article
                key={spot.name}
                className="rounded-2xl border border-forest-950/8 bg-white p-6 transition-colors hover:border-forest-950/20"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold tracking-[0.14em] text-forest-700 uppercase">
                    <MapPin className="size-3.5" />
                    {spot.category}
                  </span>
                  <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800">
                    {spot.distance}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-forest-950">
                  {spot.name}
                </h3>
                <p className="mt-2 text-sm leading-7 text-ink-500">{spot.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="site-grain relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-3xl bg-forest-950 p-6 text-cream-50 sm:flex-row sm:items-center sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-gold-400/15 blur-3xl"
          />
          <div className="relative max-w-xl">
            <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              Ready to book your stay?
            </h2>
            <p className="mt-2 text-sm leading-7 text-cream-100/70">
              Check live room availability and reserve in under a minute. Pay a
              small advance or pay at the hotel.
            </p>
          </div>
          <Link href="/#rooms" className="site-btn-gold relative shrink-0">
            Browse available rooms
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}
