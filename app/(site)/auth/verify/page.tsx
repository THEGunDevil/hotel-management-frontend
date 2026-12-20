/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  fetchCurrentUser,
  isVerified,
  logoutRequest,
  sendOtp,
  verifyOtp,
  type OtpChannel,
} from "@/lib/authApi";
import { useSiteSettings } from "@/lib/queries";

export default function VerifyPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const site = useSiteSettings();
  const [code, setCode] = useState("");
  const [channel, setChannel] = useState<OtpChannel>("email");
  const [notice, setNotice] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const sentFor = useRef<string | null>(null);
  const phoneAvailable = site.phone_verification_enabled;

  const user = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    retry: false,
  });

  const send = useMutation({
    mutationFn: (ch: OtpChannel) => sendOtp(ch),
    onSuccess: (_data, ch) => {
      setNotice(
        ch === "phone"
          ? "A new 6-digit code is on its way to your phone."
          : "A new 6-digit code is on its way to your email.",
      );
      setCooldown(60);
    },
  });

  const verify = useMutation({
    mutationFn: ({ codeValue, ch }: { codeValue: string; ch: OtpChannel }) =>
      verifyOtp({ channel: ch, code: codeValue }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["user"] });
      router.replace("/my-bookings");
    },
  });

  const signOut = useMutation({
    mutationFn: async () => {
      try {
        await logoutRequest();
      } catch {
        // Ignore network errors while leaving the verify screen.
      }
    },
    onSuccess: async () => {
      await qc.removeQueries({ queryKey: ["user"] });
      router.replace("/auth/login");
    },
  });

  useEffect(() => {
    if (!user.data || isVerified(user.data)) return;
    if (sentFor.current === user.data.id) return;
    sentFor.current = user.data.id;
    // Registration already sent a code, so do not request another one now.
    if (new URLSearchParams(window.location.search).get("sent") === "1") {
      setNotice("We sent a 6-digit code to your email.");
      setCooldown(60);
      return;
    }
    send.mutate("email");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.data]);

  function chooseChannel(next: OtpChannel) {
    if (next === channel) return;
    setChannel(next);
    setCode("");
    verify.reset();
    send.reset();
    setNotice("");
    send.mutate(next);
  }

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((v) => v - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const error = verify.error ?? send.error;

  return (
    <div className="bg-cream-50 py-12 sm:py-16">
      <div className="site-container">
        <div className="mx-auto max-w-lg">
          {user.isLoading ? (
            <div
              role="status"
              className="site-card flex flex-col items-center gap-3 p-10 text-center"
            >
              <Loader2 className="size-6 animate-spin text-forest-700" />
              <p className="text-sm text-ink-500">Checking your session…</p>
            </div>
          ) : !user.data ? (
            <div className="site-card p-8 text-center sm:p-10">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-cream-100 text-clay-600">
                <ShieldCheck className="size-5" />
              </span>
              <h1 className="mt-4 font-display text-2xl font-semibold text-forest-950">
                Please sign in first
              </h1>
              <p className="mt-2 text-sm leading-6 text-ink-500">
                We need to know which account to verify. Sign in and we will
                bring you right back here.
              </p>
              <Link href="/auth/login" className="site-btn-primary mt-6">
                Go to sign in
              </Link>
            </div>
          ) : isVerified(user.data) ? (
            <div className="site-card p-8 text-center sm:p-10">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-forest-50 text-forest-700">
                <CheckCircle2 className="size-5" />
              </span>
              <h1 className="mt-4 font-display text-2xl font-semibold text-forest-950">
                Your account is already verified
              </h1>
              <p className="mt-2 text-sm leading-6 text-ink-500">
                You can sign in and manage your bookings.
              </p>
              <Link href="/my-bookings" className="site-btn-primary mt-6">
                Go to my bookings
              </Link>
            </div>
          ) : (
            <div className="site-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-forest-900 text-gold-400">
                  <MailCheck className="size-5" />
                </span>
                <div>
                  <span className="site-eyebrow">One last step</span>
                  <h1 className="font-display text-2xl font-semibold text-forest-950 sm:text-3xl">
                    Verify your {channel === "phone" ? "phone" : "email"}
                  </h1>
                </div>
              </div>

              {phoneAvailable && (
                <div
                  role="tablist"
                  aria-label="Verification method"
                  className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-sand-100 p-1"
                >
                  {(["email", "phone"] as OtpChannel[]).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      role="tab"
                      aria-selected={channel === ch}
                      onClick={() => chooseChannel(ch)}
                      className={`h-9 cursor-pointer rounded-lg text-xs font-bold capitalize transition-colors ${
                        channel === ch
                          ? "bg-white text-forest-950 shadow-sm"
                          : "text-ink-500 hover:text-forest-900"
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              )}

              <p className="mt-4 text-sm leading-7 text-ink-500">
                We sent a 6-digit code to{" "}
                <b className="font-semibold text-forest-950">
                  {channel === "phone"
                    ? user.data.phone || "your phone number"
                    : user.data.email || "your email address"}
                </b>
                . Enter it below to finish setting up your {site.hotel_name} guest
                account. You can also verify later from the reminder banner.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                  <span>{error.message}</span>
                </div>
              )}
              {notice && !error && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-forest-200 bg-forest-50 px-3.5 py-3 text-sm text-forest-800"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-forest-600" />
                  <span>{notice}</span>
                </div>
              )}

              <form
                className="mt-5 space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (code.length === 6)
                    verify.mutate({ codeValue: code, ch: channel });
                }}
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="email-otp"
                    className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                  >
                    6-digit code
                  </label>
                  <Input
                    id="email-otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="••••••"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.replace(/\D/g, ""));
                      verify.reset();
                    }}
                    className="h-14 rounded-xl text-center font-mono text-2xl tracking-[0.55em]"
                  />
                  <p className="text-xs text-ink-500">
                    The code expires in 10 minutes.{" "}
                    {channel === "phone"
                      ? "Check that your number is correct and try again if it has not arrived."
                      : "Check your spam folder if it has not arrived."}
                  </p>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="h-12 w-full rounded-xl text-sm"
                  disabled={code.length !== 6 || verify.isPending}
                >
                  {verify.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Checking…
                    </>
                  ) : channel === "phone" ? (
                    "Verify phone"
                  ) : (
                    "Verify email"
                  )}
                </Button>
              </form>

              <div className="mt-5 flex flex-col gap-3 border-t border-forest-950/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  disabled={send.isPending || cooldown > 0}
                  onClick={() => {
                    verify.reset();
                    send.mutate(channel);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-forest-800 underline decoration-forest-800/30 underline-offset-4 hover:text-forest-600 disabled:cursor-not-allowed disabled:text-ink-500 disabled:no-underline"
                >
                  <RefreshCw
                    className={`size-3.5 ${send.isPending ? "animate-spin" : ""}`}
                  />
                  {send.isPending
                    ? "Sending…"
                    : cooldown > 0
                      ? `Send a new code (${cooldown}s)`
                      : "Send a new code"}
                </button>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Link
                    href="/my-bookings"
                    className="text-sm font-semibold text-forest-800 underline decoration-forest-800/30 underline-offset-4 hover:text-forest-600"
                  >
                    Verify later
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut.mutate()}
                    disabled={signOut.isPending}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-forest-900"
                  >
                    <LogOut className="size-3.5" />
                    Use a different account
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
