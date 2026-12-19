"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Compass,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { PublicPageHero } from "@/components/PublicPageHero";
import { useSiteSettings } from "@/lib/queries";
import { DEFAULT_SITE_SETTINGS, formatTime12, telHref } from "@/lib/siteSettings";
import type { PublicSettings } from "@/lib/api";
import { useSyncExternalStore } from "react";

const STORY_IMAGE =
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=80";
const DINING_IMAGE =
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1100&q=80";

const VALUES = [
  {
    icon: Sparkles,
    title: "Quietly clean",
    text: "Every room is aired, wiped down and reset between guests. Fresh linen and towels come as standard, never as an extra.",
  },
  {
    icon: HeartHandshake,
    title: "Honest hospitality",
    text: "The price you see is the price you pay. Breakfast is included, and the front desk will help you plan your day without a sales pitch.",
  },
  {
    icon: ShieldCheck,
    title: "Safe and steady",
    text: "A gated compound, CCTV in shared areas, a standby generator and someone awake at the desk through the night.",
  },
];

export function AboutContent({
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
  const faqs = [
    {
      q: "What are the check-in and check-out times?",
      a: `Check-in starts at ${formatTime12(site.check_in_time)} and check-out is by ${formatTime12(site.check_out_time)}. If you arrive on an early bus or train, leave your bags at the desk while your room is prepared.`,
    },
    {
      q: "How do I reach the hotel?",
      a: `We are at ${site.address}. Rickshaws and CNG auto-rickshaws from the bus stand take about 5–10 minutes. Call the front desk if you need help with directions.`,
    },
    {
      q: "Is breakfast included?",
      a: "Yes. Every stay includes home-style breakfast, served from 7:30 am to 10:00 am in the ground-floor dining room. Lunch and dinner are available on request.",
    },
    {
      q: "What do I need for check-in?",
      a: "Bring a valid National ID (NID) or passport for each adult guest. Our desk will record the details as required by local rules.",
    },
    {
      q: "Can I book without an account?",
      a: "Yes. Enter your name and phone number on the booking form. You will get a booking reference right away and can look it up later on My Bookings.",
    },
    {
      q: "How do I pay?",
      a: "Choose pay at hotel or an advance deposit when you book. We accept cash, card and mobile banking at the desk. Card payments are processed at the property.",
    },
  ];

  const contactCards = [
    {
      icon: MapPin,
      label: "Address",
      value: site.address,
      href: site.map_url || undefined,
      linkLabel: "Open in Maps",
    },
    {
      icon: Phone,
      label: "Front desk",
      value: `${site.phone}\nOpen 24 hours`,
      href: telHref(site.phone),
      linkLabel: "Call now",
    },
    {
      icon: Mail,
      label: "Email",
      value: `${site.email}\nWe reply within a day`,
      href: `mailto:${site.email}`,
      linkLabel: "Send email",
    },
    {
      icon: Clock,
      label: "Arrival times",
      value: `Check-in from ${formatTime12(site.check_in_time)}\nCheck-out by ${formatTime12(site.check_out_time)}`,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-cream-50 text-forest-950">
      <PublicPageHero
        eyebrow="About & Contact"
        title={
          <>
            A family-run hotel in the heart of{" "}
            <span className="text-gold-400">{site.location_label}.</span>
          </>
        }
        description={`${site.hotel_name} is a small, independent hotel at ${site.location_label}. We look after travellers, families and people working away from home.`}
      />

      <main className="flex-1">
        {/* Story */}
        <section className="site-container grid items-start gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="site-eyebrow">
              <Users className="size-4" />
              Our story
            </span>
            <h2 className="site-title mt-3">
              Hospitality that feels like home.
            </h2>
            <div className="site-copy mt-4 space-y-4">
              <p>
                {site.hotel_name} began with a simple idea: a traveller should be
                able to step off a bus after a long journey and find a clean
                bed, a hot shower and a warm meal close by. Years later, that is
                still the whole idea.
              </p>
              <p>
                Our team lives locally. We know which rickshaw stand is closest,
                when the river boats leave, and where to find the best local
                food in town. Ask us anything — we would rather help than see
                you go without.
              </p>
              <p>
                Every booking is handled directly by the hotel. There is no
                middleman and no surprise charge at the desk.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { value: "12", label: "Comfortable rooms" },
                { value: "24/7", label: "Front desk" },
                { value: formatTime12(site.check_in_time), label: "Check-in from" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-forest-950/8 bg-white px-4 py-4"
                >
                  <p className="font-display text-2xl font-semibold text-forest-950">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ink-500">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="relative col-span-2 h-64 overflow-hidden rounded-3xl sm:h-80">
              <Image
                src={STORY_IMAGE}
                alt={`${site.hotel_name} at dusk`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="relative h-44 overflow-hidden rounded-2xl sm:col-span-2 sm:h-52">
              <Image
                src={DINING_IMAGE}
                alt="A comfortable, quiet guest room"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="border-y border-forest-950/8 bg-white">
          <div className="site-container py-14 sm:py-20">
            <div className="max-w-xl">
              <span className="site-eyebrow">
                <ShieldCheck className="size-4" />
                What we promise
              </span>
              <h2 className="site-title mt-3">Small hotel, high standards.</h2>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {VALUES.map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-forest-950/8 bg-cream-50/60 p-6"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-forest-900 text-gold-400">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-ink-500">{text}</p>
                </div>
              ))}
            </div>

            {site.policies.length > 0 && (
              <ul className="mt-8 grid gap-3 rounded-2xl border border-forest-950/8 bg-cream-50/60 p-5 sm:grid-cols-2">
                {site.policies.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-sm font-medium text-forest-950"
                  >
                    <span className="size-1.5 rounded-full bg-clay-500" />
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="site-container scroll-mt-24 py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <span className="site-eyebrow">
                <Clock className="size-4" />
                Frequently asked
              </span>
              <h2 className="site-title mt-3">Before you arrive.</h2>
              <p className="site-copy mt-3">
                A few practical answers. For anything else, the front desk is
                one call away.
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

        {/* Contact & location */}
        <section
          id="contact"
          className="scroll-mt-24 border-t border-forest-950/8 bg-white"
        >
          <div className="site-container py-14 sm:py-20">
            <div className="max-w-xl">
              <span className="site-eyebrow">
                <MapPin className="size-4" />
                Find us
              </span>
              <h2 className="site-title mt-3">Contact & directions.</h2>
              <p className="site-copy mt-3">
                We are easy to reach by rickshaw or CNG from anywhere in town.
                Call ahead and we will keep the gate light on for you.
              </p>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {contactCards.map(({ icon: Icon, label, value, href, linkLabel }) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-forest-950/8 bg-cream-50/60 p-5"
                  >
                    <span className="grid size-10 place-items-center rounded-xl bg-forest-900 text-gold-400">
                      <Icon className="size-4" />
                    </span>
                    <p className="mt-3 text-[0.68rem] font-bold tracking-[0.16em] text-clay-600 uppercase">
                      {label}
                    </p>
                    <p className="mt-1 text-sm leading-6 font-medium whitespace-pre-line text-forest-950">
                      {value}
                    </p>
                    {href && (
                      <a
                        href={href}
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel={href.startsWith("http") ? "noreferrer" : undefined}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest-800 underline decoration-forest-800/30 underline-offset-4 hover:text-forest-600"
                      >
                        {linkLabel}
                        <ArrowRight className="size-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>

              <div className="site-grain relative flex min-h-80 flex-col justify-between overflow-hidden rounded-3xl bg-forest-950 p-6 text-cream-50 sm:p-8">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 600 360"
                  className="pointer-events-none absolute inset-0 size-full opacity-25"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M-20 80 C120 20 260 140 400 70 C500 20 560 60 640 30"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M-20 250 C140 190 300 300 460 230 C540 195 600 215 640 200"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M60 -20 C110 90 40 220 120 380"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M420 -20 C380 100 470 230 410 380"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>

                <div className="relative">
                  <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-white/5 px-3 py-1.5 text-[0.65rem] font-bold tracking-[0.18em] text-gold-300 uppercase">
                    <Compass className="size-3.5" />
                    {site.location_label}
                  </span>
                  <h3 className="mt-4 max-w-sm font-display text-2xl leading-snug text-white sm:text-3xl">
                    Minutes from the river ghat, the bus stand and the town
                    centre.
                  </h3>
                </div>

                <div className="relative mt-10 space-y-2 text-sm text-cream-100/75">
                  <p className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-gold-400" />
                    River ghat — about 8 minutes on foot
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-gold-400" />
                    Local bus stand — about 5 minutes by rickshaw
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-gold-400" />
                    Local heritage sites — short rickshaw ride
                  </p>
                </div>

                <Link href="/#rooms" className="site-btn-gold relative mt-6 w-fit">
                  Check room availability
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
