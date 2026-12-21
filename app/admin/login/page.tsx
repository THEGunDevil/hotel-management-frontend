"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { validIdentifier } from "@/lib/validation";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Receipt,
  ShieldCheck,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginRequest } from "@/lib/authApi";
import { useSiteSettings } from "@/lib/queries";

const highlights = [
  {
    icon: CalendarCheck,
    title: "Bookings & arrivals",
    text: "Review requests, confirm stays and manage check-in.",
  },
  {
    icon: Receipt,
    title: "Invoices & vouchers",
    text: "Print a clean invoice for any stay in seconds.",
  },
  {
    icon: Wallet,
    title: "Payments & reports",
    text: "Record payments and see daily revenue at a glance.",
  },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const site = useSiteSettings();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [formError, setFormError] = useState("");

  const login = useMutation({
    mutationFn: loginRequest,

    onSuccess: (data) => {
      const profile = data.user;

      if (!profile?.id) {
        setFormError("The server did not return a valid user account.");
        return;
      }
      const role = profile.role ?? data.role;

      if (role !== "admin" && role !== "staff") {
        setFormError("This account does not have staff access.");
        return;
      }
      const user = {
        id: profile.id,
        user_name: profile.user_name ?? "",
        email: profile.email ?? "",
        phone: profile.phone ?? "",
        address: profile.address,
        role: profile.role ?? data.role ?? "guest",
      };

      queryClient.setQueryData(["user"], user);
      queryClient.removeQueries({ queryKey: ["bookings"] });

      window.location.replace("/admin");
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    login.reset();

    const clean = identifier.trim().toLowerCase();
    if (!clean)
      return setFormError("Enter your email address or phone number.");
    if (!validIdentifier(clean) || clean.length > 254) return setFormError("Enter a valid email or phone number.");
    if (!password) return setFormError("Enter your password.");

    login.mutate({ identifier: clean, password });
  }

  const error = formError || login.error?.message;
  const busy = login.isPending;

  return (
    <div className="flex min-h-screen flex-col bg-sand-50 text-forest-950">
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </div>
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
          {/* Brand panel */}
          <section className="site-grain relative hidden flex-col justify-between overflow-hidden rounded-3xl bg-forest-950 p-10 text-cream-50 shadow-xl lg:flex">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-gold-400/10 blur-3xl"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 600 180"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full text-gold-400/10"
            >
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                d="M0,110 C150,65 300,155 450,105 C520,82 565,92 600,105"
              />
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                d="M0,138 C170,100 320,175 480,130 C540,112 575,118 600,126"
              />
            </svg>

            <div className="relative flex items-center justify-between">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-cream-100/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400"
              >
                <ArrowLeft className="size-4" />
                Back to website
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/25 bg-white/5 px-3 py-1.5 text-[0.65rem] font-bold tracking-[0.18em] text-gold-300 uppercase">
                <ShieldCheck className="size-3.5" />
                Staff portal
              </span>
            </div>

            <div className="relative max-w-md space-y-5">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-white/10 text-gold-400 ring-1 ring-white/10">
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
                <span className="font-display text-xl font-semibold text-white">
                  {site.hotel_name}
                </span>
              </div>
              <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-white">
                The front desk, organised.
              </h1>
              <p className="text-sm leading-7 text-cream-100/70">
                Sign in to manage arrivals, rooms, guests and payments for{" "}
                {site.hotel_name}. Staff and admin accounts only.
              </p>
            </div>

            <ul className="relative space-y-4 border-t border-white/10 pt-6">
              {highlights.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-gold-400">
                    <Icon className="size-4" />
                  </span>
                  <div className="text-sm leading-snug">
                    <p className="font-semibold text-white">{title}</p>
                    <p className="mt-0.5 text-cream-100/65">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Sign-in card */}
          <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-5">
            <div className="flex items-center justify-between lg:hidden">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:text-forest-600"
              >
                <ArrowLeft className="size-4" />
                Back to website
              </Link>
              <span className="inline-flex items-center gap-2 text-sm font-bold text-forest-950">
                <span className="grid size-7 place-items-center rounded-lg bg-forest-900 text-gold-400">
                  <ShieldCheck className="size-4" />
                </span>
                {site.hotel_name}
              </span>
            </div>

            <div className="admin-surface p-6 sm:p-8">
              <div className="space-y-1.5">
                <span className="site-eyebrow">Staff sign in</span>
                <h2 className="font-display text-3xl font-semibold text-forest-950">
                  Welcome back
                </h2>
                <p className="text-sm text-ink-500">
                  Use your staff email address or phone number.
                </p>
              </div>

              {error && (
                <div
                  id="login-error"
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="login-id"
                    className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                  >
                    Email or phone
                  </Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
                    <Input
                      id="login-id"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="you@example.com or 01712-345678"
                      autoComplete="username"
                      autoFocus
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={254}
                      disabled={busy}
                      aria-invalid={!!error}
                      aria-describedby={error ? "login-error" : undefined}
                      className="h-11 rounded-xl pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="login-password"
                    className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                  >
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
                    <Input
                      id="login-password"
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyUp={(e) => setCapsOn(e.getModifierState("CapsLock"))}
                      onKeyDown={(e) => setCapsOn(e.getModifierState("CapsLock"))}
                      onBlur={() => setCapsOn(false)}
                      placeholder="Your password"
                      autoComplete="current-password"
                      maxLength={72}
                      disabled={busy}
                      aria-invalid={!!error}
                      aria-describedby={
                        [error && "login-error", capsOn && "caps-hint"]
                          .filter(Boolean)
                          .join(" ") || undefined
                      }
                      className="h-11 rounded-xl pr-11 pl-10"
                    />
                    <button
                      type="button"
                      aria-label={showPw ? "Hide password" : "Show password"}
                      aria-pressed={showPw}
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-ink-500 transition-colors hover:bg-forest-950/5 hover:text-forest-900"
                    >
                      {showPw ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                  {capsOn && (
                    <p
                      id="caps-hint"
                      className="flex items-center gap-1.5 pt-0.5 text-xs text-amber-700"
                    >
                      <TriangleAlert className="size-3.5" />
                      Caps Lock is on.
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={busy}
                  className="h-11 w-full rounded-xl text-sm"
                >
                  {busy ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Signing in…
                    </>
                  ) : (
                    "Sign in to dashboard"
                  )}
                </Button>
              </form>

              <div className="mt-6 space-y-2 border-t border-forest-950/8 pt-5 text-center">
                <p className="text-sm text-ink-500">
                  Authorized staff only. Contact your administrator if you need
                  an account.
                </p>
                <p className="text-xs text-ink-500">
                  A guest looking for a booking?{" "}
                  <Link
                    href="/my-bookings"
                    className="font-semibold text-forest-800 underline decoration-forest-800/30 underline-offset-4"
                  >
                    Find it here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
