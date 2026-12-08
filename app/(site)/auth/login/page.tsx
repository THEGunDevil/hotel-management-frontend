"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const clean = identifier.trim().toLowerCase();
    if (!clean) {
      setError("Enter your email address or phone number.");
      return;
    }
    if (password.length < 4) {
      setError("Enter your password (at least 4 characters).");
      return;
    }

    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      const isStaff = clean === "admin@padmahotel.com" && password === "admin123";
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "prh_session",
          JSON.stringify({
            identifier: clean,
            role: isStaff ? "staff" : "guest",
            signedInAt: new Date().toISOString(),
          })
        );
      }
      router.push(isStaff ? "/admin" : "/bookings");
    } catch {
      setError("Could not sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      {/* Main Split Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-12 md:px-10">
        <div className="grid w-full gap-8 lg:grid-cols-2 lg:items-center">
          {/* Left Emerald Summary */}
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
                Welcome back to Padma Riverside Hotel
              </h1>
              <p className="text-sm leading-relaxed text-emerald-100">
                Sign in to manage your upcoming stays in Shahzadpur, check payment
                balances, or open the staff desk.
              </p>
            </div>

            <div className="space-y-2 rounded-xl bg-emerald-950/60 p-4 text-xs text-emerald-200">
              <div className="flex items-center gap-2 font-medium text-amber-300">
                <ShieldCheck className="size-4" />
                Guest & Staff Portal Access
              </div>
              <p className="leading-relaxed">
                Guests can sign in with email or mobile number. Staff accounts
                route directly to <b className="text-white">/admin</b>.
              </p>
            </div>
          </div>

          {/* Right Sign-In Card */}
          <Card className="mx-auto w-full max-w-md border-stone-200 bg-white">
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold text-stone-900">Sign in</h2>
                <p className="text-sm text-stone-600">
                  Enter your email or phone number to continue.
                </p>
              </div>

              {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="login-id">Email or Phone</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="login-id"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="you@example.com or 01712-345678"
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="login-password">Password</Label>
                    <button
                      type="button"
                      onClick={() => {
                        setIdentifier("admin@padmahotel.com");
                        setPassword("admin123");
                        setError("");
                      }}
                      className="text-xs font-medium text-emerald-900 underline hover:text-emerald-700"
                    >
                      Fill staff login
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="login-password"
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-9 pr-10"
                    />
                    <button
                      type="button"
                      aria-label="Toggle password visibility"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700"
                    >
                      {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-900 hover:bg-emerald-800"
                >
                  {submitting ? "Signing in…" : "Sign in"}
                </Button>
              </form>

              <p className="border-t border-stone-100 pt-4 text-center text-sm text-stone-600">
                Don&apos;t have an account?{" "}
                <Link
                  href="/auth/register"
                  className="font-medium text-emerald-900 underline hover:text-emerald-700"
                >
                  Create one
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}