"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginRequest } from "@/lib/authApi";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [formError, setFormError] = useState("");

  const login = useMutation({
    mutationFn: loginRequest,

    onSuccess: (data) => {
      const profile = data.user;

      if (!profile?.id) {
        setFormError("Server did not return a valid user account.");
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

      router.replace(
        user.role === "admin" || user.role === "staff"
          ? "/admin/bookings"
          : "/my-bookings",
      );
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    login.reset();

    const clean = identifier.trim().toLowerCase();
    if (!clean)
      return setFormError("Enter your email address or phone number.");
    if (!password) return setFormError("Enter your password.");

    login.mutate({ identifier: clean, password });
  }

  const error = formError || login.error?.message;

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-stone-50 text-stone-900">
      {/* Subtle Dot Grid Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(#a8a29e 0.75px, transparent 0.75px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* Soft Emerald & Amber Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-28 top-12 size-96 rounded-full bg-emerald-800/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-28 bottom-20 size-96 rounded-full bg-amber-400/15 blur-3xl"
      />

      {/* Gentle River Wave Silhouette at Bottom */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-44 w-full text-emerald-900/[0.06]"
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

      <main className="relative mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 md:px-10 md:py-14">
        <div className="grid w-full gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          {/* Left Brand Showcase Panel */}
          <div className="relative hidden flex-col justify-between overflow-hidden rounded-3xl border border-emerald-950/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 p-9 text-white shadow-xl lg:flex">
            {/* Decorative Glows & River Contour Inside Left Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none -right-16 -top-16 absolute size-64 rounded-full bg-amber-300/15 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none -bottom-20 -left-12 absolute size-72 rounded-full bg-teal-400/15 blur-2xl"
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

            <div className="relative space-y-6">
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-200 transition-colors hover:text-white"
                >
                  <ArrowLeft className="size-4" />
                  Back to rooms
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-emerald-950/70 px-3 py-1 text-xs font-medium text-amber-300 backdrop-blur-xs">
                  <Sparkles className="size-3.5" />
                  Brahmanbaria
                </span>
              </div>

              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-200/85">
                  <Building2 className="size-4 text-amber-300" />
                  Padma Riverside Hotel
                </div>
                <h1 className="text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
                  Welcome back to a calm riverside stay
                </h1>
                <p className="text-sm leading-relaxed text-emerald-100/90">
                  Sign in to manage your upcoming reservations, print booking
                  vouchers, check balances, or access the front desk operations
                  portal.
                </p>
              </div>
            </div>

            <div className="relative space-y-3 rounded-2xl border border-white/10 bg-emerald-950/65 p-5 text-xs text-emerald-100 backdrop-blur-xs">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
                <ShieldCheck className="size-4" />
                Guest &amp; Staff Portal Access
              </div>
              <p className="leading-relaxed text-emerald-100/85">
                Guests can sign in with their registered email address or mobile
                number to view their bookings. Staff and admin accounts are
                routed directly to the reservations desk.
              </p>
            </div>
          </div>

          {/* Right Sign-In Form Card */}
          <div className="mx-auto w-full max-w-md space-y-4">
            <div className="lg:hidden">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-900 hover:text-emerald-700"
              >
                <ArrowLeft className="size-4" />
                Back to rooms
              </Link>
            </div>

            <Card className="rounded-3xl border-stone-200/90 bg-white/95 shadow-xl ring-1 ring-black/5 backdrop-blur-xs">
              <CardContent className="space-y-6 p-6 sm:p-8">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Account Sign In
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                    Sign in
                  </h2>
                  <p className="text-sm text-stone-600">
                    Enter your email or phone number to continue.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="login-id"
                      className="text-xs font-semibold uppercase tracking-wider text-stone-600"
                    >
                      Email or Phone
                    </Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-3 size-4 text-stone-400" />
                      <Input
                        id="login-id"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="you@example.com or 01712-345678"
                        autoComplete="username"
                        maxLength={254}
                        className="h-11 rounded-xl border-stone-300 bg-stone-50/70 pl-10 focus-visible:ring-emerald-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="login-password"
                      className="text-xs font-semibold uppercase tracking-wider text-stone-600"
                    >
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3 size-4 text-stone-400" />
                      <Input
                        id="login-password"
                        type={showPw ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        maxLength={72}
                        className="h-11 rounded-xl border-stone-300 bg-stone-50/70 pl-10 pr-11 focus-visible:ring-emerald-800"
                      />
                      <button
                        type="button"
                        aria-label={
                          showPw ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPw((v) => !v)}
                        className="absolute right-3 top-3 rounded-md p-0.5 text-stone-400 transition-colors hover:text-stone-700"
                      >
                        {showPw ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={login.isPending}
                    className="h-11 w-full rounded-xl bg-emerald-900 text-sm font-semibold text-white shadow-xs transition-all hover:bg-emerald-800"
                  >
                    {login.isPending ? "Signing in…" : "Sign in"}
                  </Button>
                </form>

                <p className="border-t border-stone-100 pt-5 text-center text-sm text-stone-600">
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/auth/register"
                    className="font-semibold text-emerald-900 underline decoration-emerald-900/40 underline-offset-4 hover:text-emerald-700"
                  >
                    Create one
                  </Link>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}