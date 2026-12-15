"use client";

import { useState, SubmitEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarCheck,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Receipt,
  Sparkles,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginRequest } from "@/lib/authApi";

const HOTEL_NAME = "Padma Riverside Hotel";

const highlights = [
  {
    icon: CalendarCheck,
    title: "Upcoming stays",
    text: "See and manage your reservations.",
  },
  {
    icon: Receipt,
    title: "Booking vouchers",
    text: "Print a voucher for any booking.",
  },
  {
    icon: Wallet,
    title: "Balances",
    text: "Check what you've paid and what's due.",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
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
        setFormError("Server did not return a valid user account.");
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

      router.push("/admin");
    },
  });

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    login.reset();

    const clean = identifier.trim().toLowerCase();
    if (!clean)
      return setFormError("Enter your email address or phone number.");
    if (!password) return setFormError("Enter your password.");

    login.mutate({ identifier: clean, password });
  }

  function trackCapsLock(e: KeyboardEvent<HTMLInputElement>) {
    setCapsOn(e.getModifierState("CapsLock"));
  }

  const error = formError || login.error?.message;
  const busy = login.isPending;

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-stone-50 text-stone-900">
      {/* Background: dot grid, one ambient glow, river silhouette */}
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
        className="pointer-events-none fixed -right-28 bottom-20 size-96 rounded-full bg-amber-400/15 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-44 w-full text-emerald-900/6"
      >
        <path
          fill="currentColor"
          d="M0,128L60,138.7C120,149,240,171,360,165.3C480,160,600,128,720,117.3C840,107,960,117,1080,138.7C1200,160,1320,192,1380,208L1440,224L1440,220L1380,220C1320,220,1200,220,1080,220C960,220,840,220,720,220C600,220,480,220,360,220C240,220,120,220,60,220L0,220Z"
        />
        <path
          fill="currentColor"
          opacity="0.65"
          d="M0,165L80,154.7C160,144,320,123,480,128C640,133,800,165,960,165.3C1120,165,1280,133,1360,117.3L1440,101L1440,220L1360,220C1280,220,1120,220,960,220C800,220,640,220,480,220C320,220,160,220,80,220L0,220Z"
        />
      </svg>

      <main className="relative mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 md:px-10 md:py-14">
        <div className="grid w-full gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch">
          {/* Brand panel (desktop) */}
          <section
            aria-label={`About ${HOTEL_NAME}`}
            className="relative hidden flex-col justify-between overflow-hidden rounded-3xl border border-emerald-950/30 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 p-10 text-white shadow-xl lg:flex"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-amber-300/15 blur-2xl"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 600 180"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full text-emerald-200/10"
            >
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                d="M0,110 C150,65 300,155 450,105 C520,82 565,92 600,105"
              />
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                d="M0,138 C170,100 320,175 480,130 C540,112 575,118 600,126"
              />
            </svg>

            <div className="relative flex items-center justify-between">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-emerald-200 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
              >
                <ArrowLeft className="size-4" />
                Back to rooms
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-emerald-950/70 px-3 py-1 text-xs font-medium text-amber-300">
                <Sparkles className="size-3.5" />
                Brahmanbaria
              </span>
            </div>

            <div className="relative space-y-5">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-emerald-800/70 text-amber-300 ring-1 ring-white/10">
                  <Building2 className="size-5" />
                </span>
                <span className="text-lg font-semibold tracking-tight">
                  {HOTEL_NAME}
                </span>
              </div>
              <h1 className="max-w-md text-4xl font-bold leading-[1.1] tracking-tight">
                Welcome back to a calm riverside stay
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-emerald-100/85">
                Guests sign in with the email or mobile number they booked with.
                Staff and admins go straight to the reservations desk.
              </p>
            </div>

            <ul className="relative space-y-4 border-t border-white/10 pt-6">
              {highlights.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-amber-300">
                    <Icon className="size-4" />
                  </span>
                  <div className="text-sm leading-snug">
                    <p className="font-semibold">{title}</p>
                    <p className="text-emerald-100/75">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Sign-in card */}
          <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-5">
            {/* Compact brand header (mobile / tablet) */}
            <div className="flex items-center justify-between lg:hidden">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-emerald-900 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800"
              >
                <ArrowLeft className="size-4" />
                Back to rooms
              </Link>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-950">
                <span className="grid size-7 place-items-center rounded-lg bg-emerald-900 text-amber-300">
                  <Building2 className="size-4" />
                </span>
                {HOTEL_NAME}
              </span>
            </div>

            <Card className="rounded-3xl border-stone-200/90 bg-white/95 shadow-xl ring-1 ring-black/5 backdrop-blur-xs">
              <CardContent className="space-y-6 p-6 sm:p-8">
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                    Sign in
                  </h2>
                  <p className="text-sm text-stone-600">
                    Use your email address or phone number.
                  </p>
                </div>

                {error && (
                  <div
                    id="login-error"
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="login-id"
                      className="text-sm font-medium text-stone-700"
                    >
                      Email or phone
                    </Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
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
                        className="h-11 rounded-xl border-stone-300 bg-stone-50/70 pl-10 focus-visible:ring-emerald-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="login-password"
                      className="text-sm font-medium text-stone-700"
                    >
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
                      <Input
                        id="login-password"
                        type={showPw ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyUp={trackCapsLock}
                        onKeyDown={trackCapsLock}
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
                        className="h-11 rounded-xl border-stone-300 bg-stone-50/70 pl-10 pr-12 focus-visible:ring-emerald-800"
                      />
                      <button
                        type="button"
                        aria-label={showPw ? "Hide password" : "Show password"}
                        aria-pressed={showPw}
                        onClick={() => setShowPw((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800 focus-visible:outline-2 focus-visible:outline-emerald-800"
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
                    className="h-11 w-full rounded-xl bg-emerald-900 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-800 focus-visible:ring-emerald-800"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
                        Signing in…
                      </>
                    ) : (
                      "Sign in"
                    )}
                  </Button>
                </form>

                <p className="text-center text-sm text-stone-500">
                  Authorized staff only. Contact your administrator if you need
                  an account.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
