
"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { usePathname } from "next/navigation";

function Header() {
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href;

  const navLinks = [
    { href: "/", label: "Rooms" },
    { href: "/amenities", label: "Amenities & Guide" },
    { href: "/my-bookings", label: "My Bookings" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-emerald-900 bg-emerald-950 px-4 py-4 text-white md:px-10">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <Link href="/" className="flex flex-col">
          <b className="text-lg tracking-tight">
            Padma Riverside Hotel
          </b>
          <span className="text-[11px] uppercase tracking-widest text-emerald-300">
            Shahzadpur · Sirajganj
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm md:flex">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`font-medium transition-colors ${
                isActive(href)
                  ? "text-amber-300"
                  : "text-emerald-100 hover:text-white"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/auth/login"
            className="text-sm text-emerald-200 hover:text-white"
          >
            Sign in
          </Link>

          <Link href="/auth/register">
            <Button
              size="sm"
              className="bg-amber-500 font-medium text-emerald-950 hover:bg-amber-400"
            >
              Register
            </Button>
          </Link>

          <Link
            href="/admin"
            className="hidden border-l border-emerald-800 pl-3 text-xs text-emerald-300 underline hover:text-white sm:inline"
          >
            Staff login
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;
