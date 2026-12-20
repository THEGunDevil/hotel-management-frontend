"use client";

import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useSiteSettings } from "@/lib/queries";
import { formatTime12, telHref, whatsappHref } from "@/lib/siteSettings";

const EXPLORE = [
  { href: "/#rooms", label: "Rooms & rates" },
  { href: "/amenities", label: "Amenities & guide" },
  { href: "/about", label: "About the hotel" },
  { href: "/about#faq", label: "Frequently asked questions" },
];

const GUESTS = [
  { href: "/my-bookings", label: "Find my booking" },
  { href: "/auth/login", label: "Guest sign in" },
  { href: "/auth/register", label: "Create an account" },
  { href: "/admin/login", label: "Staff portal" },
];

function Footer() {
  const site = useSiteSettings();
  const socials = [
    site.facebook_url ? { href: site.facebook_url, label: "Facebook" } : null,
    site.instagram_url ? { href: site.instagram_url, label: "Instagram" } : null,
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <footer className="site-grain relative overflow-hidden bg-forest-950 text-cream-100">
      <div className="site-container relative py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div className="max-w-sm space-y-4">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-white/8 text-gold-400 ring-1 ring-white/10">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="size-5"
                  aria-hidden="true"
                >
                  <path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-5h6v5M9 11h.01M15 11h.01" />
                </svg>
              </span>
              <div>
                <p className="font-display text-xl font-semibold text-white">
                  {site.hotel_name}
                </p>
                <p className="text-[0.65rem] font-bold tracking-[0.22em] text-gold-400 uppercase">
                  {site.tagline}
                </p>
              </div>
            </div>
            <p className="text-sm leading-7 text-cream-100/65">
              {site.footer_text}
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-cream-100/80">
                Direct booking
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-cream-100/80">
                No hidden fees
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-cream-100/80">
                Pay at hotel
              </span>
            </div>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
                {socials.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-gold-300 underline decoration-gold-400/30 underline-offset-4 transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Explore */}
          <div>
            <h2 className="text-[0.7rem] font-bold tracking-[0.22em] text-gold-400 uppercase">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {EXPLORE.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cream-100/70 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Guests */}
          <div>
            <h2 className="text-[0.7rem] font-bold tracking-[0.22em] text-gold-400 uppercase">
              For guests
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {GUESTS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cream-100/70 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h2 className="text-[0.7rem] font-bold tracking-[0.22em] text-gold-400 uppercase">
              Visit us
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm text-cream-100/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" />
                <span>{site.address}</span>
              </li>
              <li>
                <a
                  href={telHref(site.phone)}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="size-4 shrink-0 text-gold-400" />
                  {site.phone}
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref(site.whatsapp)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="size-4 shrink-0 text-gold-400" />
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="size-4 shrink-0 text-gold-400" />
                  {site.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold-400" />
                <span>
                  Check-in from {formatTime12(site.check_in_time)}
                  <br />
                  Check-out by {formatTime12(site.check_out_time)}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-white/10 pt-6 text-xs text-cream-100/45 sm:flex-row sm:items-center">
          <p>© 2026 {site.hotel_name}. All rights reserved.</p>
          <p>
            {site.location_label} ·{" "}
            {site.deposit_enabled
              ? "Advance deposit or pay at the hotel"
              : "Pay at the hotel"}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
