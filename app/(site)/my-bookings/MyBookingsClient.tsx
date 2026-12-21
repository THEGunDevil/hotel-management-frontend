"use client";

import { validPhone } from "@/lib/validation";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowRight,
  BedDouble,
  Building2,
  Calendar,
  CalendarCheck2,
  LogOut,
  MapPin,
  Phone,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  UserCheck,
  Wallet,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ConfirmDialog from "@/components/ConfirmDialog";
import { PageState } from "@/components/Shell";
import { PublicPageHero } from "@/components/PublicPageHero";
import { StatusBadge } from "@/components/StatusBadge";

import {
  bdt,
  Booking,
  cancelBooking,
  getBookings,
  getRooms,
  lookupGuestBooking,
  nights,
  nightsText,
  PublicSettings,
} from "@/lib/api";
import { AuthApiError, fetchCurrentUser } from "@/lib/authApi";
import { formatDateLabel } from "@/lib/helpers";
import { useSiteSettings } from "@/lib/queries";
import { DEFAULT_SITE_SETTINGS, formatTime12 } from "@/lib/siteSettings";
import { useLang } from "@/lib/i18n";

type FilterTab = "all" | "active" | "history";

function digits(phone?: string | null) {
  return (phone ?? "").replace(/\D/g, "").replace(/^880/, "0");
}

function asBookings(data: unknown): Booking[] {
  if (Array.isArray(data)) return data as Booking[];
  if (data && typeof data === "object") {
    const o = data as { bookings?: unknown; data?: unknown };
    if (Array.isArray(o.bookings)) return o.bookings as Booking[];
    if (Array.isArray(o.data)) return o.data as Booking[];
  }
  return [];
}

function bookingReference(booking: Booking) {
  const reference = (booking as Booking & { booking_reference?: string })
    .booking_reference;
  return reference || `#${booking.id.slice(0, 8).toUpperCase()}`;
}

function statusDetailsFor(
  site: PublicSettings,
): Record<string, { note: string; accent: string; icon: React.ReactNode }> {
  return {
    Confirmed: {
      note: `Confirmed · Check-in from ${formatTime12(site.check_in_time)} at our ${site.location_label} reception.`,
      accent: "border-l-forest-600",
      icon: <ShieldCheck className="size-3.5 text-forest-700" />,
    },
    "Checked-in": {
      note: "You are checked in · Enjoy your stay with us.",
      accent: "border-l-sky-500",
      icon: <UserCheck className="size-3.5 text-sky-700" />,
    },
    Pending: {
      note: "Awaiting confirmation · The front desk will call you shortly.",
      accent: "border-l-amber-500",
      icon: <Calendar className="size-3.5 text-amber-700" />,
    },
    Completed: {
      note: `Completed stay · Thank you for choosing ${site.hotel_name}.`,
      accent: "border-l-ink-500",
      icon: <LogOut className="size-3.5 text-ink-500" />,
    },
    Cancelled: {
      note: "This reservation has been cancelled.",
      accent: "border-l-red-500",
      icon: <XCircle className="size-3.5 text-red-600" />,
    },
    "No-show": {
      note: "This reservation was marked as a no-show.",
      accent: "border-l-red-500",
      icon: <XCircle className="size-3.5 text-red-600" />,
    },
  };
}

export function MyBookingsClient({
  initialSettings,
}: {
  initialSettings?: PublicSettings;
}) {
  const { lang } = useLang();
  const qc = useQueryClient();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const fetched = useSiteSettings();
  const site = mounted
    ? fetched
    : (initialSettings ?? DEFAULT_SITE_SETTINGS);
  const STATUS_DETAILS = statusDetailsFor(site);

  const [voucher, setVoucher] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [tab, setTab] = useState<FilterTab>("all");

  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupReference, setLookupReference] = useState("");
  const [lookupError, setLookupError] = useState("");

  const userQuery = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      try {
        return await fetchCurrentUser();
      } catch (error) {
        if (error instanceof AuthApiError && error.status === 401) return null;
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const user = userQuery.data ?? null;
  const isStaff = user?.role === "staff" || user?.role === "admin";

  const bookingsQuery = useQuery({
    queryKey: ["bookings", user?.id ?? user?.phone ?? "none"],
    enabled: !userQuery.isLoading && !!user,
    queryFn: async () => {
      const list = asBookings(await getBookings());
      if (isStaff) return list;
      if (!user?.phone) return [];
      const mine = digits(user.phone);
      return list.filter((booking) => digits(booking.phone) === mine);
    },
  });

  const guestLookup = useMutation({
    mutationFn: lookupGuestBooking,
    onSuccess: () => setTab("all"),
  });

  const roomsQuery = useQuery({
    queryKey: ["rooms"],
    queryFn: getRooms,
    staleTime: 5 * 60 * 1000,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelBooking(id),
    onSuccess: async () => {
      setCancelTarget(null);
      toast.success("Booking cancelled. The room is free again.");
      await Promise.all(
        ["bookings", "rooms", "payments", "activities"].map((k) =>
          qc.invalidateQueries({ queryKey: [k] }),
        ),
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not cancel the booking.");
    },
  });

  const bookings: Booking[] = user
    ? asBookings(bookingsQuery.data)
    : guestLookup.data
      ? [guestLookup.data]
      : [];

  const rooms = Array.isArray(roomsQuery.data) ? roomsQuery.data : [];
  const getRoomDetails = (roomId: string) =>
    rooms.find((room) => room.id === roomId);

  const isActiveStatus = (status: string) =>
    status === "Pending" || status === "Confirmed" || status === "Checked-in";

  const activeCount = bookings.filter((b) => isActiveStatus(b.status)).length;
  const historyCount = bookings.length - activeCount;

  const filteredBookings = bookings.filter((booking) => {
    if (tab === "active") return isActiveStatus(booking.status);
    if (tab === "history") return !isActiveStatus(booking.status);
    return true;
  });

  function handleGuestLookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validPhone(lookupPhone)) { setLookupError("Enter a valid phone number, like 01711000111."); return; }
    if (!lookupReference.trim().replace(/^#/, "")) { setLookupError("Enter your booking reference."); return; }
    setLookupError("");
    guestLookup.mutate({
      phone: lookupPhone.trim(),
      booking_reference: lookupReference.trim().toUpperCase(),
    });
  }

  function resetGuestLookup() {
    guestLookup.reset();
    setLookupPhone("");
    setLookupReference("");
    setLookupError("");
    setTab("all");
    setVoucher(null);
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream-50 text-forest-950">
      <PublicPageHero
        eyebrow={`${site.hotel_name} · Guest portal`}
        title="My Bookings"
        description={
          user ? (
            <>
                {lang === "bn" ? "এই অ্যাকাউন্টের বুকিং " : "Reservations linked to "}
              <span className="font-semibold text-white">
                {user.user_name || "your account"}
              </span>
              {user.phone ? ` (${user.phone})` : ""}.
            </>
          ) : guestLookup.data ? (
            <>
              Reservation found for{" "}
              <span className="font-semibold text-white">
                {guestLookup.data.guest}
              </span>
              .
            </>
          ) : (
            "Find your reservation with your phone number and booking reference. No account required."
          )
        }
      >
        {(user || guestLookup.data) && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex h-11 items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-4 backdrop-blur-sm">
              <span className="text-[0.65rem] font-bold tracking-[0.16em] text-cream-100/70 uppercase">
                Active stays
              </span>
              <span className="font-display text-xl font-semibold text-gold-400">
                {activeCount}
              </span>
            </div>
            <Link href="/#rooms" className="site-btn-gold h-11">
              <Plus className="size-4" />
              Book a room
            </Link>
          </div>
        )}
      </PublicPageHero>

      <main className="site-container w-full flex-1 py-10 sm:py-14">
        {userQuery.isLoading ? (
          <div className="site-card flex flex-col items-center gap-3 p-12 text-center">
            <span className="size-6 animate-spin rounded-full border-2 border-forest-700 border-t-transparent" />
            <p className="text-sm text-ink-500">Checking your session…</p>
          </div>
        ) : !user && !guestLookup.data ? (
          /* Guest lookup */
          <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="site-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-forest-900 text-gold-400">
                  <CalendarCheck2 className="size-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-forest-950">
                    Find your reservation
                  </h2>
                  <p className="text-sm text-ink-500">
                    Enter the phone number and reference from your booking.
                  </p>
                </div>
              </div>

              {guestLookup.isError && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                >
                  {guestLookup.error.message ||
                    "Reservation not found. Please check your details."}
                </div>
              )}

              <form onSubmit={handleGuestLookup} className="mt-6 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="lookup-phone"
                    className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                  >
                    Phone number
                  </label>
                  <div className="relative">
                    <Phone className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
                    <input
                      id="lookup-phone"
                      type="tel"
                      value={lookupPhone}
                      onChange={(e) => setLookupPhone(e.target.value)}
                      placeholder="01712345678"
                      required
                      maxLength={15}
                      className="site-field pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="lookup-reference"
                    className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
                  >
                    Booking reference
                  </label>
                  <div className="relative">
                    <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
                    <input
                      id="lookup-reference"
                      type="text"
                      value={lookupReference}
                      onChange={(e) => setLookupReference(e.target.value)}
                      placeholder="#B63EABA6"
                      required
                      maxLength={13}
                      className="site-field pl-10 font-mono uppercase"
                    />
                  </div>
                  <p className="text-xs text-ink-500">
                    Your reference is shown in your confirmation and on your
                    voucher.
                  </p>
                </div>

                {lookupError && <p role="alert" className="text-sm text-red-600">{lookupError}</p>}
                <Button
                  type="submit"
                  disabled={
                    guestLookup.isPending ||
                    !lookupPhone.trim() ||
                    !lookupReference.trim()
                  }
                  className="h-11 w-full rounded-xl"
                >
                  {guestLookup.isPending ? (
                    "Finding reservation…"
                  ) : (
                    <>
                      <Search className="size-4" />
                      Find my booking
                    </>
                  )}
                </Button>
              </form>
            </div>

            <div className="space-y-4">
              <div className="site-card p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-cream-100 text-clay-600">
                  <ShieldCheck className="size-5" />
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-forest-950">
                  What you can do here
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-6 text-ink-500">
                  <li className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-clay-500" />
                    View your stay dates, room and payment plan
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-clay-500" />
                    Print or save a reservation voucher
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-clay-500" />
                    Sign in to cancel an upcoming stay yourself
                  </li>
                </ul>
              </div>

              <div className="site-grain rounded-2xl bg-forest-950 p-6 text-cream-50">
                <h3 className="font-display text-xl font-semibold text-white">
                  Have a guest account?
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-cream-100/70">
                  Sign in to see every booking at once — no reference needed.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/auth/login" className="site-btn-gold h-10 text-sm">
                    Sign in
                  </Link>
                  <Link
                    href="/auth/register"
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Create account
                  </Link>
                </div>
              </div>

              <p className="px-1 text-center text-xs text-ink-500">
                Looking for rooms instead?{" "}
                <Link
                  href="/#rooms"
                  className="font-semibold text-forest-800 underline decoration-forest-800/30 underline-offset-4"
                >
                  Browse availability
                </Link>
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div
                role="tablist"
                aria-label="Booking filters"
                className="inline-flex w-fit flex-wrap rounded-xl border border-forest-950/8 bg-white p-1 shadow-xs"
              >
                {(
                  [
                    ["all", `All (${bookings.length})`],
                    ["active", `Upcoming (${activeCount})`],
                    ["history", `Past (${historyCount})`],
                  ] as [FilterTab, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={tab === key}
                    onClick={() => setTab(key)}
                    className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                      tab === key
                        ? "bg-forest-900 text-cream-50 shadow-xs"
                        : "text-ink-500 hover:text-forest-950"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                {!user && guestLookup.data && (
                  <button
                    type="button"
                    onClick={resetGuestLookup}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-forest-800 hover:text-forest-600"
                  >
                    <Search className="size-4" />
                    Find another booking
                  </button>
                )}
                <Link
                  href="/#rooms"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:text-forest-600"
                >
                  <Plus className="size-4" />
                  Reserve another room
                </Link>
              </div>
            </div>

            <PageState
              loading={!!user && bookingsQuery.isLoading && !bookingsQuery.data}
              error={user ? bookingsQuery.error : null}
            >
              {filteredBookings.length === 0 ? (
                <div className="site-card mx-auto flex max-w-lg flex-col items-center gap-3 p-10 text-center">
                  <span className="grid size-14 place-items-center rounded-2xl bg-cream-100 text-clay-600">
                    <Calendar className="size-6" />
                  </span>
                  <p className="font-display text-xl font-semibold text-forest-950">
                    {bookings.length === 0
                      ? "No reservations yet"
                      : "No bookings in this tab"}
                  </p>
                  <p className="max-w-sm text-sm leading-6 text-ink-500">
                    {bookings.length === 0
                      ? "You have not made any reservations yet. Pick your dates on the home page to book a room."
                      : "Switch tabs above to see your other reservations."}
                  </p>
                  <Link href="/#rooms" className="site-btn-primary mt-2">
                    Browse rooms
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredBookings.map((b) => {
                    const room = getRoomDetails(b.room_id);
                    const stayNights = Math.max(
                      1,
                      nights(b.check_in, b.check_out),
                    );
                    const total =
                      b.total > 0
                        ? b.total + (b.extra ?? 0)
                        : room
                          ? room.price * stayNights
                          : 0;
                    const canCancel =
                      !!user &&
                      (b.status === "Confirmed" || b.status === "Pending");
                    const details =
                      STATUS_DETAILS[b.status] ?? {
                        note: `Check-in from ${formatTime12(site.check_in_time)} at our ${site.location_label} reception.`,
                        accent: "border-l-forest-950/15",
                        icon: <Calendar className="size-3.5 text-ink-500" />,
                      };

                    return (
                      <article
                        key={b.id}
                        className={`site-card flex flex-col overflow-hidden border-l-4 md:flex-row ${details.accent}`}
                      >
                        {/* Room image */}
                        <div className="relative h-44 w-full shrink-0 bg-sand-200 md:h-auto md:w-56">
                          {room?.image ? (
                            <Image
                              src={room.image}
                              alt={`Room ${room.number} – ${room.type}`}
                              fill
                              sizes="(max-width: 768px) 100vw, 224px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-forest-50 text-forest-700/60">
                              <BedDouble className="size-8" />
                              <span className="text-xs font-semibold">
                                {room ? `${room.type} room` : "Guest room"}
                              </span>
                            </div>
                          )}
                          {room && (
                            <span className="absolute bottom-3 left-3 rounded-full bg-forest-950/80 px-2.5 py-1 text-[0.68rem] font-bold text-cream-50 backdrop-blur-sm">
                              {bdt(room.price)} / night
                            </span>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <StatusBadge status={b.status} />
                                <span className="rounded-lg bg-sand-100 px-2 py-1 font-mono text-[0.7rem] font-semibold text-ink-700">
                                  {bookingReference(b)}
                                </span>
                              </div>
                              <h2 className="font-display text-xl font-semibold text-forest-950">
                                {room
                                  ? `Room ${room.number} · ${room.type} Room`
                                  : `Room ${b.room_id}`}
                              </h2>
                              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
                                <span>
                                  Guest:{" "}
                                  <b className="font-semibold text-forest-950">
                                    {b.guest}
                                  </b>
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Phone className="size-3" />
                                  {b.phone}
                                </span>
                              </p>
                            </div>

                            {total > 0 && (
                              <div className="rounded-xl bg-cream-50 px-4 py-2.5 sm:text-right">
                                <p className="text-[0.65rem] font-bold tracking-[0.14em] text-ink-500 uppercase">
                                  Total stay
                                </p>
                                <p className="font-display text-2xl font-semibold text-forest-950">
                                  {bdt(total)}
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Stay timeline */}
                          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl border border-forest-950/8 bg-cream-50/70 p-3.5">
                            <div>
                              <p className="text-[0.65rem] font-bold tracking-[0.14em] text-ink-500 uppercase">
                                Check-in
                              </p>
                              <p className="mt-0.5 text-sm font-bold text-forest-950">
                                {formatDateLabel(b.check_in)}
                              </p>
                              <p className="text-[0.7rem] text-ink-500">
                                From {formatTime12(site.check_in_time)}
                              </p>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <span className="rounded-full bg-forest-900/10 px-2.5 py-1 text-[0.68rem] font-bold text-forest-800">
                                {nightsText(stayNights)}
                              </span>
                              <ArrowRight className="size-3.5 text-ink-500/50" />
                            </div>
                            <div className="text-right">
                              <p className="text-[0.65rem] font-bold tracking-[0.14em] text-ink-500 uppercase">
                                Check-out
                              </p>
                              <p className="mt-0.5 text-sm font-bold text-forest-950">
                                {formatDateLabel(b.check_out)}
                              </p>
                              <p className="text-[0.7rem] text-ink-500">
                                By {formatTime12(site.check_out_time)}
                              </p>
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="flex flex-col justify-between gap-3 border-t border-forest-950/8 pt-4 sm:flex-row sm:items-center">
                            <div className="space-y-1">
                              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900">
                                {b.payment_plan === "Advance deposit" ? (
                                  <Wallet className="size-3.5 text-forest-700" />
                                ) : (
                                  <Building2 className="size-3.5 text-ink-500" />
                                )}
                                {b.payment_plan}
                                {b.deposit_method
                                  ? ` · ${b.deposit_method}`
                                  : ""}
                              </p>
                              <p className="flex items-center gap-1.5 text-xs text-ink-500">
                                {details.icon}
                                {details.note}
                              </p>
                            </div>

                            <div className="flex shrink-0 flex-wrap gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setVoucher(b)}
                                className="h-9"
                              >
                                <Printer className="size-3.5" />
                                Voucher
                              </Button>
                              {canCancel && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={cancelMutation.isPending}
                                  className="h-9 border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50"
                                  onClick={() => setCancelTarget(b)}
                                >
                                  Cancel booking
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </PageState>
          </div>
        )}
      </main>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        variant="danger"
        title="Cancel this reservation?"
        message="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmLabel="Yes, cancel booking"
        loadingLabel="Cancelling..."
        isLoading={cancelMutation.isPending}
        onConfirm={() => {
          if (cancelTarget) cancelMutation.mutate(cancelTarget.id);
        }}
        onCancel={() => setCancelTarget(null)}
      />

      {/* Booking voucher */}
      <Dialog open={!!voucher} onOpenChange={(open) => !open && setVoucher(null)}>
        <DialogContent className="sm:max-w-md">
          {voucher &&
            (() => {
              const room = getRoomDetails(voucher.room_id);
              const stayNights = Math.max(
                1,
                nights(voucher.check_in, voucher.check_out),
              );
              const total =
                voucher.total > 0
                  ? voucher.total + (voucher.extra ?? 0)
                  : room
                    ? room.price * stayNights
                    : 0;

              return (
                <div className="space-y-4">
                  <DialogHeader>
                    <DialogTitle>Reservation voucher</DialogTitle>
                  </DialogHeader>

                  <div className="overflow-hidden rounded-2xl border border-forest-950/10 bg-white">
                    <div className="site-grain bg-forest-950 px-5 py-4 text-cream-50">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-lg font-semibold text-white">
                            {site.hotel_name}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-cream-100/70">
                            <MapPin className="size-3" />
                            {site.address} · {site.phone}
                          </p>
                        </div>
                        <StatusBadge status={voucher.status} />
                      </div>
                    </div>

                    <div className="space-y-4 p-5 text-sm">
                      <div className="grid grid-cols-2 gap-y-3 text-xs">
                        {[
                          ["Booking reference", bookingReference(voucher), true],
                          ["Guest name", voucher.guest],
                          ["Phone", voucher.phone],
                          [
                            "Room",
                            room
                              ? `Room ${room.number} (${room.type})`
                              : voucher.room_id,
                          ],
                          [
                            "Check-in",
                            `${formatDateLabel(voucher.check_in)} · ${formatTime12(site.check_in_time)}`,
                          ],
                          [
                            "Check-out",
                            `${formatDateLabel(voucher.check_out)} · ${formatTime12(site.check_out_time)}`,
                          ],
                          [
                            "Payment plan",
                            `${voucher.payment_plan}${
                              voucher.deposit_method
                                ? ` (${voucher.deposit_method})`
                                : ""
                            }`,
                          ],
                        ].map(([label, value, mono]) => (
                          <div key={String(label)} className="contents">
                            <span className="text-ink-500">{label}</span>
                            <b
                              className={`text-right text-forest-950 ${
                                mono ? "font-mono" : ""
                              }`}
                            >
                              {value}
                            </b>
                          </div>
                        ))}
                      </div>

                      {total > 0 && (
                        <div className="border-t border-dashed border-forest-950/15 pt-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-ink-500">
                              Total stay ({nightsText(stayNights)})
                            </span>
                            <span className="font-display text-xl font-semibold text-forest-950">
                              {bdt(total)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => window.print()}
                      className="h-10"
                    >
                      <Printer className="size-4" />
                      Print voucher
                    </Button>
                    <Button className="h-10" onClick={() => setVoucher(null)}>
                      Close
                    </Button>
                  </div>
                </div>
              );
            })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
