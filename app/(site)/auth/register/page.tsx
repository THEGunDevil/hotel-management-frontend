"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validName, validPhone, validEmail } from "@/lib/validation";
import { loginRequest, registerRequest } from "@/lib/authApi";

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
    // Log in right after registering: sending the code needs a session.
    mutationFn: async (v: Parameters<typeof registerRequest>[0]) => {
      await registerRequest(v);
      await loginRequest({ identifier: v.email, password: v.password });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["user"] });
      router.replace("/auth/verify?sent=1");
      router.refresh();
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    register.reset();

    const next: Record<string, string> = {};
    const name = f.user_name.trim();
    const phone = f.phone.trim();
    const email = f.email.trim().toLowerCase();

    if (!validName(name)) next.user_name = "Enter your full name.";
    if (!validPhone(phone)) {
      next.phone = "Enter a valid phone number, like 01712-345678.";
    }
    if (!validEmail(email))
      next.email = "Enter a valid email address.";
    if (
      f.password.length < 8 || new TextEncoder().encode(f.password).length > 72 ||
      !/[A-Za-z]/.test(f.password) ||
      !/\d/.test(f.password)
    ) {
      next.password = "Use 8–72 bytes, with letters and numbers.";
    }
    if (f.password !== f.confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }

    setErr(next);
    if (Object.keys(next).length > 0) return;

    register.mutate({ user_name: name, phone, email, password: f.password });
  }

  const set =
    (key: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setF({ ...f, [key]: e.target.value });

  const inputClass = "h-11 rounded-xl pl-10";

  return (
    <AuthShell
      eyebrow="Guest membership"
      title="Create a guest account for faster stays."
      description="Keep your details handy, see every booking in one place, and check in at the desk without repeating your information."
      bullets={[
        "All your reservations in one tidy list",
        "Instant booking vouchers you can print",
        "Email verification keeps your account secure",
      ]}
    >
      <div className="site-card p-6 sm:p-8">
        <div className="space-y-1.5">
          <span className="site-eyebrow">New guest account</span>
          <h2 className="font-display text-3xl font-semibold text-forest-950">
            Create your account
          </h2>
          <p className="text-sm text-ink-500">
            It takes less than a minute. You can verify your email now or later.
          </p>
        </div>

        {register.error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
            <span>{register.error.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="reg-name"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Full name
            </Label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
              <Input
                id="reg-name"
                value={f.user_name}
                onChange={set("user_name")}
                placeholder="Your full name"
                autoComplete="name"
                maxLength={80}
                aria-invalid={!!err.user_name}
                className={inputClass}
              />
            </div>
            {err.user_name && (
              <p className="text-xs font-medium text-red-600">{err.user_name}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="reg-phone"
                className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
              >
                Phone
              </Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
                <Input
                  id="reg-phone"
                  type="tel"
                  value={f.phone}
                  onChange={set("phone")}
                  placeholder="01712-345678"
                  autoComplete="tel"
                  maxLength={15}
                  aria-invalid={!!err.phone}
                  className={inputClass}
                />
              </div>
              {err.phone && (
                <p className="text-xs font-medium text-red-600">{err.phone}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="reg-email"
                className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
              >
                Email
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
                <Input
                  id="reg-email"
                  type="email"
                  value={f.email}
                  onChange={set("email")}
                  placeholder="you@example.com"
                  autoComplete="email"
                  maxLength={254}
                  aria-invalid={!!err.email}
                  className={inputClass}
                />
              </div>
              {err.email && (
                <p className="text-xs font-medium text-red-600">{err.email}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="reg-password"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Password
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
              <Input
                id="reg-password"
                type={showPw ? "text" : "password"}
                value={f.password}
                onChange={set("password")}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                maxLength={72}
                aria-invalid={!!err.password}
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
            {err.password ? (
              <p className="text-xs font-medium text-red-600">{err.password}</p>
            ) : (
              <p className="text-xs text-ink-500">
                Use 8 or more characters, with letters and numbers.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="reg-confirm"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Confirm password
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
              <Input
                id="reg-confirm"
                type={showPw ? "text" : "password"}
                value={f.confirmPassword}
                onChange={set("confirmPassword")}
                placeholder="Re-enter password"
                autoComplete="new-password"
                maxLength={72}
                aria-invalid={!!err.confirmPassword}
                className={inputClass}
              />
            </div>
            {err.confirmPassword && (
              <p className="text-xs font-medium text-red-600">
                {err.confirmPassword}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={register.isPending}
            className="h-11 w-full rounded-xl text-sm"
          >
            {register.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating account…
              </>
            ) : (
              "Create account"
            )}
          </Button>
        </form>

        <p className="mt-6 border-t border-forest-950/8 pt-5 text-center text-sm text-ink-500">
          Already registered?{" "}
          <Link
            href="/auth/login"
            className="font-bold text-forest-800 underline decoration-forest-800/30 underline-offset-4 hover:text-forest-600"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
