import Link from "next/link";
import { Building2, Clock, MapPin, Phone, Shield } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t border-emerald-950/10 bg-linear-to-b from-stone-50/90 via-emerald-50/35 to-stone-100/80 text-sm text-stone-600">
      {" "}
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          {/* Hotel Info & Contact Details */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-emerald-950">
              <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-900 text-amber-300">
                <Building2 className="size-4" />
              </span>
              <span>Padma Riverside Hotel</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-emerald-800" />
                Station Road, Brahmanbaria, Sirajganj
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-stone-800">
                <Phone className="size-3.5 text-emerald-800" />
                01711-000111
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-amber-600" />
                Check-in 12:00 pm · Check-out 11:00 am
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-stone-700"
          >
            <Link
              href="/"
              className="transition-colors hover:text-emerald-900 hover:underline decoration-emerald-800"
            >
              Rooms
            </Link>
            <Link
              href="/amenities"
              className="transition-colors hover:text-emerald-900 hover:underline decoration-emerald-800"
            >
              Amenities
            </Link>
            <Link
              href="/my-bookings"
              className="transition-colors hover:text-emerald-900 hover:underline decoration-emerald-800"
            >
              My Bookings
            </Link>
            <Link
              href="/auth/login"
              className="transition-colors hover:text-emerald-900 hover:underline decoration-emerald-800"
            >
              Sign in
            </Link>
          </nav>
        </div>

        {/* Bottom Legal Line */}
        <div className="mt-6 flex flex-col justify-between gap-2 border-t border-stone-100 pt-4 text-[11px] text-stone-400 sm:flex-row sm:items-center">
          <p>© 2026 Padma Riverside Hotel. All rights reserved.</p>
          <p>Direct online reservations · Advance deposit or pay at hotel</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
