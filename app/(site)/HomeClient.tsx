"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Calendar,
  CalendarCheck,
  Car,
  Clock,
  Coffee,
  Compass,
  Droplets,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import { Pagination } from "@/components/Pagination";
import { ReserveDialog } from "@/components/ReserveDialog";
import {
  Room,
  PublicSettings,
  bdt,
  getAvailableRooms,
  nights,
  nightsText,
  today,
  tomorrow,
} from "@/lib/api";
import { useSiteSettings } from "@/lib/queries";
import { DEFAULT_SITE_SETTINGS, formatTime12, telHref } from "@/lib/siteSettings";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=80";
const ABOUT_IMAGE =
  "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80";
const DINING_IMAGE =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80";
const ROOM_FALLBACK =
  "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80";

const HIGHLIGHTS = [
  { icon: Coffee, title: "Breakfast included", text: "Home-style breakfast every morning, 7:30 – 10:00 am." },
  { icon: Wifi, title: "Fast fibre Wi-Fi", text: "Reliable enough for video calls and remote work." },
  { icon: Zap, title: "Full power backup", text: "Automatic generator keeps AC and lights running." },
  { icon: ShieldCheck, title: "24-hour front desk", text: "Late arrivals and local trips are easy to arrange." },
];

const AMENITY_PREVIEW = [
  { icon: Coffee, title: "Home-style breakfast", text: "Paratha, bhuna khichuri, eggs, fruit and fresh local tea." },
  { icon: Droplets, title: "Hot water, any hour", text: "Geysers in every attached bathroom, with fresh towels." },
  { icon: Wifi, title: "Fibre Wi-Fi throughout", text: "Dual-band access points on every floor." },
  { icon: Zap, title: "Standby generator", text: "Instant switchover during grid outages." },
  { icon: Car, title: "Secure parking", text: "Gated parking for cars and motorcycles, under CCTV." },
  { icon: Compass, title: "Local help at the desk", text: "Rickshaws, CNG and day trips arranged for you." },
];

export function HomeClient({
  initialSettings,
}: {
  initialSettings?: PublicSettings;
}) {
  const qc = useQueryClient();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const fetched = useSiteSettings();
  const site = mounted
    ? fetched
    : (initialSettings ?? DEFAULT_SITE_SETTINGS);
  const faqs = [
    {
      q: "What are the check-in and check-out times?",
      a: `Check-in starts at ${formatTime12(site.check_in_time)} and check-out is by ${formatTime12(site.check_out_time)}. Tell the front desk if you expect a late arrival and we will keep your room ready.`,
    },
    {
      q: "Do I need an account to book a room?",
      a: "No. You can book as a guest with your name and phone number. You can also create a free account to see all your stays in one place.",
    },
    {
      q: "When is my booking confirmed?",
      a: site.deposit_enabled
        ? "If you pay an advance deposit, your booking is confirmed right away. Pay-at-hotel requests are reviewed by our staff and confirmed by phone, usually within a few minutes."
        : "Pay-at-hotel requests are reviewed by our staff and confirmed by phone, usually within a few minutes.",
    },
    {
      q: "How do I pay?",
      a: site.deposit_enabled
        ? "Choose an advance deposit (a share of the total) or pay the full amount at the hotel. We accept cash, cards and mobile banking at the desk."
        : "Pay the full amount at the hotel. We accept cash, cards and mobile banking at the desk.",
    },
    {
      q: "Where is the hotel?",
      a: `We are at ${site.address} — a short rickshaw ride from the river ghat and the local bus stand.`,
    },
    {
      q: "Can I cancel my booking?",
      a: "Yes. Sign in and open My Bookings to cancel a Pending or Confirmed stay. The room is released for other guests right away.",
    },
  ];
  const [chosen, setChosen] = useState({
    check_in: "",
    check_out: "",
    guests: 1,
  });
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [page, setPage] = useState(1);
  const [pick, setPick] = useState<Room | null>(null);

  const s = {
    check_in: mounted ? chosen.check_in || today() : "",
    check_out: mounted ? chosen.check_out || tomorrow() : "",
    guests: chosen.guests,
  };

  const valid = Boolean(s.check_in && s.check_out && s.check_out > s.check_in);

  const rooms = useQuery({
    queryKey: ["available-rooms", s.check_in, s.check_out, s.guests],
    queryFn: () =>
      getAvailableRooms({
        check_in: s.check_in,
        check_out: s.check_out,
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
  const ROOM_PAGE_SIZE = 6;
  const pageCount = Math.max(1, Math.ceil(results.length / ROOM_PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pagedRooms = results.slice(
    (currentPage - 1) * ROOM_PAGE_SIZE,
    currentPage * ROOM_PAGE_SIZE,
  );

  const stayNights = valid ? Math.max(1, nights(s.check_in, s.check_out)) : 1;

  function scrollToRooms(e?: React.FormEvent) {
    e?.preventDefault();
    document.getElementById("rooms")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream-50 text-forest-950">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest-950 text-cream-50">
        <Image
          src={HERO_IMAGE}
          alt="Warm evening light over the hotel courtyard"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-forest-950 via-forest-950/85 to-forest-950/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-forest-950 to-transparent"
        />

        <div className="site-container relative pt-14 pb-36 sm:pt-20 sm:pb-44 lg:pt-24 lg:pb-52">
          <div className="max-w-2xl animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-forest-950/40 px-3.5 py-1.5 text-[0.68rem] font-bold tracking-[0.2em] text-gold-300 uppercase backdrop-blur-sm">
              <Sparkles className="size-3.5" />
              {site.location_label}
            </span>
            <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-[-0.025em] text-white sm:text-5xl lg:text-6xl">
              {site.hero_title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-cream-100/80 sm:text-lg">
              {site.hero_subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#rooms" className="site-btn-gold">
                <CalendarCheck className="size-4" />
                Check room availability
              </a>
              <Link
                href="/amenities"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Explore the hotel
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Booking search card */}
      <section className="site-container relative z-10 -mt-24 sm:-mt-28">
        <form
          onSubmit={scrollToRooms}
          className="site-card overflow-hidden p-4 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-display text-lg font-semibold text-forest-950">
                Find your dates
              </p>
              <p className="text-xs text-ink-500">
                Live availability · Free cancellation on Pending and Confirmed stays
              </p>
            </div>
            <span className="hidden items-center gap-1.5 text-xs font-semibold text-forest-700 sm:inline-flex">
              <span className="size-1.5 rounded-full bg-forest-500" />
              Book direct — best rate
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_1fr_0.8fr_auto] md:items-end md:gap-0 md:divide-x md:divide-forest-950/8">
            <div className="space-y-1.5 md:pr-4">
              <label
                htmlFor="search-check-in"
                className="flex items-center gap-1.5 text-[0.68rem] font-bold tracking-[0.16em] text-ink-500 uppercase"
              >
                <Calendar className="size-3.5 text-forest-600" />
                Check-in
              </label>
              <input
                id="search-check-in"
                type="date"
                min={mounted ? today() : undefined}
                value={s.check_in}
                onChange={(e) => {
                  setChosen({ ...s, check_in: e.target.value });
                  setPage(1);
                }}
                className="site-field"
              />
            </div>

            <div className="space-y-1.5 md:px-4">
              <label
                htmlFor="search-check-out"
                className="flex items-center gap-1.5 text-[0.68rem] font-bold tracking-[0.16em] text-ink-500 uppercase"
              >
                <Calendar className="size-3.5 text-forest-600" />
                Check-out
              </label>
              <input
                id="search-check-out"
                type="date"
                min={s.check_in || undefined}
                value={s.check_out}
                onChange={(e) => {
                  setChosen({ ...s, check_out: e.target.value });
                  setPage(1);
                }}
                className="site-field"
              />
            </div>

            <div className="space-y-1.5 md:px-4">
              <label
                htmlFor="search-guests"
                className="flex items-center gap-1.5 text-[0.68rem] font-bold tracking-[0.16em] text-ink-500 uppercase"
              >
                <Users className="size-3.5 text-forest-600" />
                Guests
              </label>
              <input
                id="search-guests"
                type="number"
                min={1}
                max={6}
                value={s.guests}
                onChange={(e) => {
                  setChosen({ ...s, guests: Math.max(1, +e.target.value || 1) });
                  setPage(1);
                }}
                className="site-field"
              />
            </div>

            <div className="md:pl-4">
              <button type="submit" className="site-btn-primary h-11 w-full">
                {valid && !rooms.isLoading
                  ? `See ${freeRooms.length} ${freeRooms.length === 1 ? "room" : "rooms"}`
                  : "Search rooms"}
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>

          {mounted && !valid && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              Check-out must be after check-in.
            </p>
          )}
        </form>
      </section>

      {/* Highlight strip */}
      <section className="site-container mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="flex items-start gap-3 rounded-2xl border border-forest-950/8 bg-white/70 p-4"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
              <Icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-forest-950">{title}</p>
              <p className="mt-0.5 text-xs leading-5 text-ink-500">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Rooms */}
      <main id="rooms" className="site-container flex-1 scroll-mt-24 py-14 sm:py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="site-eyebrow">
              <BedDouble className="size-4" />
              Rooms & suites
            </span>
            <h2 className="site-title mt-3">
              {valid ? "Rooms free for your dates" : "Choose your room"}
            </h2>
            <p className="site-copy mt-3">
              {valid
                ? `${nightsText(stayNights)} · ${s.guests} ${
                    s.guests === 1 ? "guest" : "guests"
                  } · ${s.check_in} to ${s.check_out}`
                : "Pick your dates above to see live availability."}
            </p>
          </div>

          {valid && freeRooms.length > 0 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by room type">
              {roomTypes.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={typeFilter === t}
                  onClick={() => {
                    setTypeFilter(t);
                    setPage(1);
                  }}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    typeFilter === t
                      ? "bg-forest-900 text-cream-50 shadow-sm"
                      : "border border-forest-950/12 bg-white text-ink-700 hover:border-forest-950/25"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8">
          {valid && rooms.isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              <span className="sr-only">Loading available rooms…</span>
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-forest-950/8 bg-white"
                >
                  <div className="h-52 animate-pulse bg-sand-200" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 animate-pulse rounded bg-sand-200" />
                    <div className="h-3 w-full animate-pulse rounded bg-sand-200" />
                    <div className="h-3 w-4/5 animate-pulse rounded bg-sand-200" />
                    <div className="h-10 w-full animate-pulse rounded-xl bg-sand-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : valid && rooms.isError ? (
            <div
              role="alert"
              className="site-card mx-auto flex max-w-md flex-col items-center gap-3 p-8 text-center"
            >
              <span className="grid size-12 place-items-center rounded-full bg-red-50 text-red-600">
                <Calendar className="size-5" />
              </span>
              <p className="font-display text-lg font-semibold text-forest-950">
                We could not load rooms right now
              </p>
              <p className="text-sm text-ink-500">
                Check your connection, then try again.
              </p>
              <button
                type="button"
                onClick={() => rooms.refetch()}
                className="site-btn-primary"
              >
                Try again
              </button>
            </div>
          ) : valid && results.length === 0 ? (
            <div className="site-card mx-auto flex max-w-lg flex-col items-center gap-3 p-10 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-cream-100 text-clay-600">
                <BedDouble className="size-5" />
              </span>
              <p className="font-display text-xl font-semibold text-forest-950">
                No rooms match these dates or filters
              </p>
              <p className="max-w-sm text-sm leading-6 text-ink-500">
                Try different dates, fewer guests, or show every room type.
              </p>
              <div className="mt-1 flex flex-wrap justify-center gap-2">
                {typeFilter !== "All" && (
                  <button
                    type="button"
                    onClick={() => {
                      setTypeFilter("All");
                      setPage(1);
                    }}
                    className="site-btn-primary"
                  >
                    Show all room types
                  </button>
                )}
                <Link href="/about#contact" className="site-btn-ghost">
                  Call the front desk
                </Link>
              </div>
            </div>
          ) : (
            <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pagedRooms.map((r) => (
                <article
                  key={r.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-forest-950/8 bg-white shadow-[0_24px_60px_-46px_rgba(8,37,28,0.55)] transition-shadow hover:shadow-[0_28px_60px_-34px_rgba(8,37,28,0.45)]"
                >
                  <div className="relative h-52 overflow-hidden bg-sand-200">
                    <Image
                      src={r.image || ROOM_FALLBACK}
                      alt={`${r.type} room at ${site.hotel_name}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3.5">
                      <span className="rounded-full bg-forest-950/80 px-3 py-1 text-[0.68rem] font-bold tracking-wider text-cream-50 uppercase backdrop-blur-sm">
                        Room {r.number}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[0.68rem] font-bold text-forest-950 shadow-sm">
                        <Users className="size-3" />
                        Up to {r.capacity}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-xl font-semibold text-forest-950">
                          {r.type} Room
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-ink-500">
                          {r.description ||
                            "A calm, comfortable room with attached bath and warm local hospitality."}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-end justify-between gap-3 border-t border-forest-950/8 pt-4">
                      <div>
                        <p className="font-display text-2xl font-semibold text-forest-950">
                          {bdt(r.price)}
                          <span className="ml-1 font-sans text-xs font-medium text-ink-500">
                            / night
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-forest-600">
                          {bdt(r.price * stayNights)} total ·{" "}
                          {nightsText(stayNights)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPick(r)}
                        className="site-btn-primary h-10 shrink-0 px-4"
                      >
                        Reserve
                        <ArrowUpRight className="size-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <Pagination
              page={currentPage}
              pageSize={ROOM_PAGE_SIZE}
              total={results.length}
              itemLabel="rooms"
              onPageChange={(p) => {
                setPage(p);
                document
                  .getElementById("rooms")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="mt-8"
            />
            </>
          )}
        </div>
      </main>

      {/* About the hotel */}
      <section className="border-y border-forest-950/8 bg-white">
        <div className="site-container grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className="relative h-72 overflow-hidden rounded-3xl sm:h-96">
              <Image
                src={ABOUT_IMAGE}
                alt="A calm guest room with warm wooden details"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -right-3 -bottom-6 hidden w-44 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:block lg:-right-6">
              <div className="relative h-32">
                <Image
                  src={DINING_IMAGE}
                  alt="Home-style Bengali meals served at the hotel"
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute top-5 -left-3 rounded-2xl bg-forest-950 px-4 py-3 text-cream-50 shadow-xl sm:-left-5">
              <p className="font-display text-2xl font-semibold text-gold-400">
                12
              </p>
              <p className="text-[0.65rem] font-bold tracking-[0.18em] text-cream-100/70 uppercase">
                Calm rooms
              </p>
            </div>
          </div>

          <div>
            <span className="site-eyebrow">
              <Sparkles className="size-4" />
              About {site.hotel_name}
            </span>
            <h2 className="site-title mt-3">
              A small hotel with a long memory.
            </h2>
            <p className="site-copy mt-4">
              We are a family-run hotel at {site.location_label}, a short ride
              from the river ghat and the heart of town. Our promise is simple: a
              spotless room, hot water when you need it, a proper breakfast, and
              someone at the desk at any hour.
            </p>
            <p className="site-copy mt-3">
              Whether you are visiting family, working in town, or pausing on
              the road to Rajshahi, you will find a quiet place to rest and
              people who know Brahmanbaria well.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                `Check-in from ${formatTime12(site.check_in_time)}`,
                "Breakfast included with every stay",
                ...site.policies,
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm font-medium text-forest-950"
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-forest-50 text-forest-700">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="size-3"
                      aria-hidden="true"
                    >
                      <path d="M3.5 8.5l2.8 2.8 6-6.2" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/about"
              className="site-btn-ghost mt-7"
            >
              Read our story & find us
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Amenities preview */}
      <section className="site-container py-14 sm:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="site-eyebrow">
              <Compass className="size-4" />
              Everything you need
            </span>
            <h2 className="site-title mt-3">Small comforts, done well.</h2>
            <p className="site-copy mt-3">
              The things that make a stay easy — all included with your room.
            </p>
          </div>
          <Link
            href="/amenities"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 underline decoration-forest-800/30 underline-offset-4 hover:text-forest-600"
          >
            All amenities & local guide
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AMENITY_PREVIEW.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="group rounded-2xl border border-forest-950/8 bg-white p-5 transition-colors hover:border-forest-950/20"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-forest-50 text-forest-700 transition-colors group-hover:bg-forest-800 group-hover:text-gold-400">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-forest-950">{title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-ink-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-forest-950/8 bg-cream-100/60">
        <div className="site-container grid gap-10 py-14 sm:py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="site-eyebrow">
              <Clock className="size-4" />
              Good to know
            </span>
            <h2 className="site-title mt-3">Questions, answered.</h2>
            <p className="site-copy mt-3">
              Still unsure about something? Call the front desk any time on{" "}
              <a
                href={telHref(site.phone)}
                className="font-semibold text-forest-900 underline decoration-forest-900/30 underline-offset-4"
              >
                {site.phone}
              </a>
              .
            </p>
          </div>

          <div className="divide-y divide-forest-950/10 overflow-hidden rounded-2xl border border-forest-950/8 bg-white">
            {faqs.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-forest-950 transition-colors hover:bg-cream-50 [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-forest-50 text-forest-700 transition-transform group-open:rotate-45">
                    <Plus className="size-4" />
                  </span>
                </summary>
                <p className="px-5 pb-5 text-sm leading-7 text-ink-500">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="site-container py-14 sm:py-20">
        <div className="site-grain relative overflow-hidden rounded-3xl bg-forest-950 px-6 py-10 text-cream-50 sm:px-10 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full bg-gold-400/15 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="site-eyebrow text-gold-400">
                <MapPin className="size-4" />
                {site.location_label}
              </span>
              <h2 className="mt-3 font-display text-3xl leading-tight tracking-tight text-white sm:text-4xl">
                Ready for a slower morning?
              </h2>
              <p className="mt-3 text-sm leading-7 text-cream-100/70 sm:text-base">
                Pick your dates, reserve in a minute, and let us take care of the
                rest. No account needed.
              </p>
            </div>
            <div className="flex w-full flex-wrap gap-3 sm:w-auto">
              <a href="#rooms" className="site-btn-gold flex-1 sm:flex-none">
                <CalendarCheck className="size-4" />
                Browse rooms
              </a>
              <Link
                href="/my-bookings"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:flex-none"
              >
                Find my booking
              </Link>
            </div>
          </div>
        </div>
      </section>

      {pick && (
        <ReserveDialog
          room={pick}
          check_in={s.check_in}
          check_out={s.check_out}
          onClose={() => {
            setPick(null);
            qc.invalidateQueries({ queryKey: ["available-rooms"] });
          }}
        />
      )}
    </div>
  );
}
