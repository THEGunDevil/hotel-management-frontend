"use client";

import { SubmitEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { registerRequest } from "@/lib/authApi";

export default function RegisterPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [f, setF] = useState({
    user_name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});

  const register = useMutation({
    mutationFn: registerRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["user"] });
      router.replace("/");
      router.refresh();
    },
  });

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    register.reset();

    const next: Record<string, string> = {};
    const name = f.user_name.trim();
    const phone = f.phone.trim();
    const email = f.email.trim().toLowerCase();

    if (name.length < 2) next.user_name = "Enter your full name.";
    if (!/^01\d{3}-?\d{6}$/.test(phone)) {
      next.phone = "Enter a valid phone number, like 01712-345678.";
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email address.";
    if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) {
      next.password = "Use at least 8 characters, with letters and numbers.";
    }
    if (f.password !== f.confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }

    setErr(next);
    if (Object.keys(next).length > 0) return;

    register.mutate({ user_name:name, phone, email, password: f.password });
  }

  const set = (key: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [key]: e.target.value });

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
                Create a guest account for faster stays
              </h1>
              <p className="text-sm leading-relaxed text-emerald-100">
                Keep your contact details handy and look up bookings anytime
                when visiting Brahmanbaria.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-emerald-100">
              {[
                "Complimentary home-style breakfast included with stays",
                "Advance deposit or pay-at-hotel options in BDT (৳)",
                "Instant voucher access on My Bookings",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0 text-amber-300" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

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

              {register.error && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {register.error.message}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                <div className="space-y-1">
                  <Label htmlFor="reg-name">Full name</Label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-name"
                      value={f.user_name}
                      onChange={set("user_name")}
                      placeholder="Your full name"
                      autoComplete="name"
                      maxLength={80}
                      className="pl-9"
                    />
                  </div>
                  {err.name && <p className="text-xs text-red-600">{err.name}</p>}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-phone">Phone</Label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-phone"
                      type="tel"
                      value={f.phone}
                      onChange={set("phone")}
                      placeholder="01712-345678"
                      autoComplete="tel"
                      maxLength={15}
                      className="pl-9"
                    />
                  </div>
                  {err.phone && <p className="text-xs text-red-600">{err.phone}</p>}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-email">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-email"
                      type="email"
                      value={f.email}
                      onChange={set("email")}
                      placeholder="you@example.com"
                      autoComplete="email"
                      maxLength={254}
                      className="pl-9"
                    />
                  </div>
                  {err.email && <p className="text-xs text-red-600">{err.email}</p>}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-password">Password</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-password"
                      type={showPw ? "text" : "password"}
                      value={f.password}
                      onChange={set("password")}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      maxLength={72}
                      className="pl-9 pr-10"
                    />
                    <button
                      type="button"
                      aria-label={showPw ? "Hide password" : "Show password"}
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700"
                    >
                      {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {err.password && <p className="text-xs text-red-600">{err.password}</p>}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="reg-confirm">Confirm password</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
                    <Input
                      id="reg-confirm"
                      type={showPw ? "text" : "password"}
                      value={f.confirmPassword}
                      onChange={set("confirmPassword")}
                      placeholder="Re-enter password"
                      autoComplete="new-password"
                      maxLength={72}
                      className="pl-9"
                    />
                  </div>
                  {err.confirmPassword && (
                    <p className="text-xs text-red-600">{err.confirmPassword}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={register.isPending}
                  className="w-full bg-emerald-900 hover:bg-emerald-800"
                >
                  {register.isPending ? "Creating account…" : "Create account"}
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
