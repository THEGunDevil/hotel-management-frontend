"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { validIdentifier } from "@/lib/validation";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  TriangleAlert,
} from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginRequest } from "@/lib/authApi";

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
        setFormError("The server did not return a valid user account.");
        return;
      }

      const user = {
        id: profile.id,
        user_name: profile.user_name ?? "",
        email: profile.email ?? "",
        phone: profile.phone ?? "",
        address: profile.address,
        role: profile.role ?? data.role ?? "guest",
        email_verified: profile.email_verified,
        phone_verified: profile.phone_verified,
      };

      queryClient.setQueryData(["user"], user);
      queryClient.removeQueries({ queryKey: ["bookings"] });

      if (user.role === "admin" || user.role === "staff") {
        window.location.replace("/admin/bookings");
      } else {
        router.replace("/my-bookings");
      }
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
    <AuthShell
      eyebrow="Guest & staff sign in"
      title="Welcome back to a calm riverside stay."
      description="Sign in to see your bookings, print a voucher and check your balance. Staff accounts go straight to the reservations desk."
      bullets={[
        "View upcoming and past stays in one place",
        "Print a booking voucher before you travel",
        "Staff and admin accounts open the front desk portal",
      ]}
    >
      <div className="site-card p-6 sm:p-8">
        <div className="space-y-1.5">
          <span className="site-eyebrow">Account sign in</span>
          <h2 className="font-display text-3xl font-semibold text-forest-950">
            Sign in
          </h2>
          <p className="text-sm text-ink-500">
            Use the email or phone number you booked with.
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
                {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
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
              "Sign in"
            )}
          </Button>
        </form>

        <div className="mt-6 space-y-3 border-t border-forest-950/8 pt-5 text-center text-sm">
          <p className="text-ink-500">
            New to {""}
            <span className="font-semibold text-forest-950">our hotel?</span>{" "}
            <Link
              href="/auth/register"
              className="font-bold text-forest-800 underline decoration-forest-800/30 underline-offset-4 hover:text-forest-600"
            >
              Create a guest account
            </Link>
          </p>
          <p className="text-xs text-ink-500">
            Just looking for a reservation?{" "}
            <Link
              href="/my-bookings"
              className="font-semibold text-forest-800 underline decoration-forest-800/30 underline-offset-4 hover:text-forest-600"
            >
              Find it with your reference
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
