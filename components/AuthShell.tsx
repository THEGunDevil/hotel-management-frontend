"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSiteSettings } from "@/lib/queries";

const AUTH_IMAGE =
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=80";

/** Split-screen shell shared by guest sign-in and registration. */
export function AuthShell({
  eyebrow,
  title,
  description,
  bullets,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  children: ReactNode;
}) {
  const site = useSiteSettings();
  return (
    <div className="bg-cream-50 py-10 sm:py-14 lg:py-16">
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
          {/* Brand panel */}
          <section className="site-grain relative hidden min-h-[36rem] flex-col justify-between overflow-hidden rounded-3xl bg-forest-950 p-9 text-cream-50 lg:flex">
            <Image
              src={AUTH_IMAGE}
              alt=""
              fill
              sizes="50vw"
              className="object-cover opacity-35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-br from-forest-950 via-forest-950/85 to-forest-950/40"
            />

            <div className="relative flex items-center justify-between gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-cream-100/80 transition-colors hover:text-white"
              >
                <ArrowLeft className="size-4" />
                Back to rooms
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/25 bg-forest-950/50 px-3 py-1.5 text-[0.65rem] font-bold tracking-[0.18em] text-gold-300 uppercase backdrop-blur-sm">
                <Sparkles className="size-3.5" />
                {site.hotel_name}
              </span>
            </div>

            <div className="relative max-w-md space-y-4">
              <p className="text-[0.68rem] font-bold tracking-[0.22em] text-gold-400 uppercase">
                {eyebrow}
              </p>
              <h1 className="font-display text-3xl leading-[1.1] tracking-tight text-white xl:text-4xl">
                {title}
              </h1>
              <p className="text-sm leading-7 text-cream-100/75">{description}</p>
            </div>

            <ul className="relative space-y-3 rounded-2xl border border-white/10 bg-forest-950/45 p-5 backdrop-blur-sm">
              {bullets.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-6 text-cream-100/85"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold-400" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* Form side */}
          <div className="mx-auto flex w-full max-w-lg flex-col justify-center">
            <div className="mb-4 flex items-center justify-between">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:text-forest-600 lg:invisible"
              >
                <ArrowLeft className="size-4" />
                Back to rooms
              </Link>
              <ThemeToggle />
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
