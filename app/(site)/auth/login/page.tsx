"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchCurrentUser, loginRequest } from "@/lib/authApi";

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
  console.log(error);

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-12 md:px-10">
        <div className="grid w-full gap-8 lg:grid-cols-2 lg:items-center">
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
                Welcome back to Demo Riverside Hotel
              </h1>
              <p className="text-sm leading-relaxed text-emerald-100">
                Sign in to manage your upcoming stays in Brahmanbaria, check
                payment balances, or open the staff desk.
              </p>
            </div>

            <div className="space-y-2 rounded-xl bg-emerald-950/60 p-4 text-xs text-emerald-200">
              <div className="flex items-center gap-2 font-medium text-amber-300">
                <ShieldCheck className="size-4" />
                Guest & Staff Portal Access
              </div>
              <p className="leading-relaxed">
                Guests can sign in with email or mobile number. Staff accounts
                go straight to the staff desk.
              </p>
            </div>
          </div>

          <Card className="mx-auto w-full max-w-md border-stone-200 bg-white">
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold text-stone-900">
                  Sign in
                </h2>
                <p className="text-sm text-stone-600">
                  Enter your email or phone number to continue.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="login-id">Email or Phone</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="login-id"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="you@example.com or 01712-345678"
                      autoComplete="username"
                      maxLength={254}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="login-password"
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      maxLength={72}
                      className="pl-9 pr-10"
                    />
                    <button
                      type="button"
                      aria-label={showPw ? "Hide password" : "Show password"}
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
                </div>

                <Button
                  type="submit"
                  disabled={login.isPending}
                  className="w-full bg-emerald-900 hover:bg-emerald-800"
                >
                  {login.isPending ? "Signing in…" : "Sign in"}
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
