"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const router = useRouter();
  const [f, setF] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErr: Record<string, string> = {};

    if (f.name.trim().length < 2) nextErr.name = "Enter your full name.";
    if (!/^01\d{3}-?\d{6}$/.test(f.phone.trim())) {
      nextErr.phone = "Enter a valid phone number, like 01712-345678.";
    }
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) {
      nextErr.email = "Enter a valid email address.";
    }
    if (f.password.length < 6) {
      nextErr.password = "Use at least 6 characters.";
    }
    if (f.password !== f.confirmPassword) {
      nextErr.confirmPassword = "Passwords do not match.";
    }

    setErr(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 350));
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "prh_session",
          JSON.stringify({
            name: f.name.trim(),
            phone: f.phone.trim(),
            email: f.email.trim().toLowerCase(),
            role: "guest",
            registeredAt: new Date().toISOString(),
          }),
        );
      }
      router.push("/");
    } catch {
      setErr({ form: "Could not create account. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-12 md:px-10">
        <div className="grid w-full gap-8 lg:grid-cols-2 lg:items-center">
          {/* Left Emerald Highlights */}
          <div className="hidden space-y-6 rounded-2xl bg-emerald-900 p-8 text-white lg:block">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-emerald-200 hover:text-white"
            >
              <ArrowLeft className="size-4" />
              Back to rooms
            </Link>

            <div className="space-y-2">
              <h1 className="text-3xl font-semibold leading-tight">
                Create a guest account for faster stays
              </h1>
              <p className="text-sm leading-relaxed text-emerald-100">
                Keep your contact details handy and look up bookings anytime
                when visiting Shahzadpur.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-emerald-100">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-amber-300" />
                Complimentary home-style breakfast included with stays
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-amber-300" />
                Advance deposit or pay-at-hotel options in BDT (৳)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-amber-300" />
                Instant voucher access on My Bookings
              </li>
            </ul>
          </div>

          {/* Right Registration Card */}
          <Card className="mx-auto w-full max-w-md border-stone-200 bg-white">
            <CardContent className="space-y-5 pt-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold text-stone-900">
                  Create guest account
                </h2>
                <p className="text-sm text-stone-600">
                  Fill in your details below to register.
                </p>
              </div>

              {err.form && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {err.form}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <Label htmlFor="reg-name">Full name</Label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-name"
                      value={f.name}
                      onChange={(e) => setF({ ...f, name: e.target.value })}
                      placeholder="Your full name"
                      className="pl-9"
                    />
                  </div>
                  {err.name && (
                    <p className="text-xs text-red-600">{err.name}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-phone">Phone</Label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-phone"
                      value={f.phone}
                      onChange={(e) => setF({ ...f, phone: e.target.value })}
                      placeholder="01712-345678"
                      className="pl-9"
                    />
                  </div>
                  {err.phone && (
                    <p className="text-xs text-red-600">{err.phone}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-email">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-email"
                      type="email"
                      value={f.email}
                      onChange={(e) => setF({ ...f, email: e.target.value })}
                      placeholder="you@example.com"
                      className="pl-9"
                    />
                  </div>
                  {err.email && (
                    <p className="text-xs text-red-600">{err.email}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-password">Password</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-password"
                      type={showPw ? "text" : "password"}
                      value={f.password}
                      onChange={(e) => setF({ ...f, password: e.target.value })}
                      placeholder="At least 6 characters"
                      className="pl-9 pr-10"
                    />
                    <button
                      type="button"
                      aria-label="Toggle password visibility"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700"
                    >
                      {showPw ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                  {err.password && (
                    <p className="text-xs text-red-600">{err.password}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-confirm">Confirm password</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-confirm"
                      type={showPw ? "text" : "password"}
                      value={f.confirmPassword}
                      onChange={(e) =>
                        setF({ ...f, confirmPassword: e.target.value })
                      }
                      placeholder="Re-enter password"
                      className="pl-9"
                    />
                  </div>
                  {err.confirmPassword && (
                    <p className="text-xs text-red-600">
                      {err.confirmPassword}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-900 hover:bg-emerald-800"
                >
                  {submitting ? "Creating account…" : "Create account"}
                </Button>
              </form>

              <p className="border-t border-stone-100 pt-4 text-center text-sm text-stone-600">
                Already registered?{" "}
                <Link
                  href="/auth/login"
                  className="font-medium text-emerald-900 underline hover:text-emerald-700"
                >
                  Sign in
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
