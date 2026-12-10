
"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  BedDouble,
  Building2,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  MoveRightIcon,
  Phone,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wallet,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ConfirmDialog from "@/components/ConfirmDialog";
import { PageState } from "@/components/Shell";

import {
  bdt,
  Booking,
  getBookings,
  getRooms,
  lookupGuestBooking,
  nights,
  nightsText,
  setBookingStatus,
} from "@/lib/api";

import {
  AuthApiError,
  fetchCurrentUser,
} from "@/lib/authApi";

import { formatDateLabel } from "@/lib/helpers";

type FilterTab = "all" | "active" | "history";

function digits(phone?: string | null) {
  return (phone ?? "").replace(/\D/g, "").replace(/^880/, "0");
}

function asBookings(data: unknown): Booking[] {
  if (Array.isArray(data)) return data as Booking[];

  if (data && typeof data === "object") {
    const o = data as {
      bookings?: unknown;
      data?: unknown;
    };

    if (Array.isArray(o.bookings)) return o.bookings as Booking[];
    if (Array.isArray(o.data)) return o.data as Booking[];
  }

  return [];
}

function bookingReference(booking: Booking) {
  const reference = (
    booking as Booking & { booking_reference?: string }
  ).booking_reference;

  return reference || `#${booking.id.slice(0, 8).toUpperCase()}`;
}

export default function MyBookingsPage() {
  const qc = useQueryClient();

  const [voucher, setVoucher] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [tab, setTab] = useState<FilterTab>("all");

  // Guest lookup form
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupReference, setLookupReference] = useState("");

  // Current user: 401 means guest is not logged in.
  const userQuery = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      try {
        return await fetchCurrentUser();
      } catch (error) {
        if (
          error instanceof AuthApiError &&
          error.status === 401
        ) {
          return null;
        }

        throw error;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const user = userQuery.data ?? null;

  const isStaff =
    user?.role === "staff" || user?.role === "admin";

  // Registered user bookings
  const bookingsQuery = useQuery({
    queryKey: [
      "bookings",
      user?.id ?? user?.phone ?? "none",
    ],
    enabled: !userQuery.isLoading && !!user,
    queryFn: async () => {
      const list = asBookings(await getBookings());

      if (isStaff) return list;
      if (!user?.phone) return [];

      const mine = digits(user.phone);

      return list.filter(
        (booking) => digits(booking.phone) === mine,
      );
    },
  });

  // Guest booking lookup (without login)
  const guestLookup = useMutation({
    mutationFn: lookupGuestBooking,
    onSuccess: () => {
      setTab("all");
    },
  });

  // Public room details
  const roomsQuery = useQuery({
    queryKey: ["rooms"],
    queryFn: getRooms,
    staleTime: 5 * 60 * 1000,
  });

  // Cancel booking
  const cancelMutation = useMutation({
    mutationFn: (id: string) =>
      setBookingStatus(id, "Cancelled"),

    onSuccess: async () => {
      setCancelTarget(null);

      await qc.invalidateQueries({
        queryKey: ["bookings"],
      });

      await qc.invalidateQueries({
        queryKey: ["rooms"],
      });
    },
  });

  // Combine registered-user and guest lookup results
  const bookings: Booking[] = user
    ? asBookings(bookingsQuery.data)
    : guestLookup.data
      ? [guestLookup.data]
      : [];

  const rooms = Array.isArray(roomsQuery.data)
    ? roomsQuery.data
    : [];

  const getRoomDetails = (roomId: string) =>
    rooms.find((room) => room.id === roomId);

  const isActiveStatus = (status: string) =>
    status === "Pending" ||
    status === "Confirmed" ||
    status === "Checked-in";

  const activeCount = bookings.filter(
    (booking) => isActiveStatus(booking.status),
  ).length;

  const historyCount = bookings.length - activeCount;

  const filteredBookings = bookings.filter((booking) => {
    if (tab === "active") {
      return isActiveStatus(booking.status);
    }

    if (tab === "history") {
      return !isActiveStatus(booking.status);
    }

    return true;
  });

  const statusMeta = (status: string) => {
    switch (status) {
      case "Confirmed":
        return {
          badge:
            "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20",
          accent: "border-l-emerald-600",
          icon: (
            <CheckCircle2 className="size-3.5 text-emerald-600" />
          ),
          note:
            "Confirmed · Check-in from 12:00 pm at Station Road reception.",
        };

      case "Checked-in":
        return {
          badge:
            "bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-600/20",
          accent: "border-l-teal-600",
          icon: (
            <UserCheck className="size-3.5 text-teal-600" />
          ),
          note:
            "Currently checked in · Enjoy your riverside stay!",
        };

      case "Pending":
        return {
          badge:
            "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25",
          accent: "border-l-amber-500",
          icon: (
            <Clock className="size-3.5 text-amber-600" />
          ),
          note:
            "Awaiting confirmation · Front desk will call shortly.",
        };

      case "Checked-out":
        return {
          badge:
            "bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-500/20",
          accent: "border-l-stone-400",
          icon: (
            <LogOut className="size-3.5 text-stone-500" />
          ),
          note:
            "Completed stay · Thank you for visiting Padma Riverside Hotel.",
        };

      case "Cancelled":
        return {
          badge:
            "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20",
          accent: "border-l-red-500",
          icon: (
            <XCircle className="size-3.5 text-red-600" />
          ),
          note: "This reservation has been cancelled.",
        };

      default:
        return {
          badge:
            "bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-500/20",
          accent: "border-l-stone-300",
          icon: (
            <Clock className="size-3.5 text-stone-500" />
          ),
          note:
            "Check-in from 12:00 pm at Station Road reception.",
        };
    }
  };

  function handleGuestLookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    guestLookup.mutate({
      phone: lookupPhone.trim(),
      booking_reference: lookupReference.trim().toUpperCase(),
    });
  }

  function resetGuestLookup() {
    guestLookup.reset();
    setLookupPhone("");
    setLookupReference("");
    setTab("all");
    setVoucher(null);
  }

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">

      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-emerald-950/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 px-4 py-10 text-white md:px-10 md:py-14">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-amber-300/15 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-teal-400/10 blur-3xl"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 1200 160"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full text-emerald-200/10"
        >
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            d="M0,105 C260,55 520,145 780,95 C960,60 1100,85 1200,100"
          />
        </svg>

        <div className="relative mx-auto flex max-w-4xl flex-col justify-between gap-6 sm:flex-row sm:items-end">

          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-emerald-950/70 px-3.5 py-1 text-xs font-medium text-amber-300 backdrop-blur-xs">
              <Sparkles className="size-3.5" />
              Padma Riverside Hotel · Guest Portal
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
              My <span className="text-amber-300">Bookings</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-emerald-100/90">
              {user ? (
                <>
                  Showing reservations linked to{" "}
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
                "Find your reservation using your phone number and booking reference. No account required."
              )}
            </p>
          </div>

          {(user || guestLookup.data) && (
            <div className="flex items-center gap-3">
              <div className="flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-emerald-950/65 px-4 text-right backdrop-blur-xs">
                <p className="flex text-[11px] font-semibold uppercase tracking-wider text-emerald-200/80">
                  Active Stays
                  <MoveRightIcon size={15} className="ml-0.5" />
                </p>

                <p className="text-lg font-bold text-amber-300">
                  {activeCount}
                </p>
              </div>

              <Link href="/">
                <Button className="h-11 gap-1.5 rounded-xl bg-amber-400 px-4 font-semibold text-emerald-950 shadow-sm transition-all hover:bg-amber-300">
                  <Plus className="size-4" />
                  Book a Room
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 md:px-10 md:py-10">

        {userQuery.isLoading ? (
          <div className="py-16 text-center text-sm text-stone-500">
            Checking your session...
          </div>
        ) : !user && !guestLookup.data ? (

          /* Guest Booking Lookup Form */
          <Card className="mx-auto w-full max-w-lg border-stone-200/90 bg-white shadow-sm">
            <CardContent className="space-y-5 p-6 sm:p-8">

              <div className="space-y-2 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-900">
                  <CalendarCheck2 className="size-7" />
                </div>

                <h2 className="text-xl font-semibold text-stone-900">
                  Find your reservation
                </h2>

                <p className="text-sm leading-relaxed text-stone-600">
                  No account needed. Enter your phone number and booking
                  reference to view your reservation and download your voucher.
                </p>
              </div>

              {guestLookup.isError && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {guestLookup.error.message ||
                    "Reservation not found. Please check your details."}
                </div>
              )}

              <form onSubmit={handleGuestLookup} className="space-y-4">

                <div className="space-y-1.5">
                  <Label htmlFor="lookup-phone">
                    Phone number
                  </Label>

                  <div className="relative">
                    <Phone className="absolute left-3 top-3 size-4 text-stone-400" />

                    <Input
                      id="lookup-phone"
                      type="tel"
                      value={lookupPhone}
                      onChange={(e) => setLookupPhone(e.target.value)}
                      placeholder="01712345678"
                      required
                      maxLength={15}
                      className="h-11 pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lookup-reference">
                    Booking reference
                  </Label>

                  <div className="relative">
                    <Search className="absolute left-3 top-3 size-4 text-stone-400" />

                    <Input
                      id="lookup-reference"
                      type="text"
                      value={lookupReference}
                      onChange={(e) => setLookupReference(e.target.value)}
                      placeholder="#B63EABA6"
                      required
                      maxLength={13}
                      className="h-11 pl-10 font-mono uppercase"
                    />
                  </div>

                  <p className="text-xs text-stone-500">
                    Your booking reference is available in your confirmation.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={
                    guestLookup.isPending ||
                    !lookupPhone.trim() ||
                    !lookupReference.trim()
                  }
                  className="h-11 w-full bg-emerald-900 hover:bg-emerald-800"
                >
                  {guestLookup.isPending ? (
                    "Finding reservation..."
                  ) : (
                    <>
                      <Search className="mr-2 size-4" />
                      Find my booking
                    </>
                  )}
                </Button>
              </form>

              <div className="border-t border-stone-100 pt-4 text-center">
                <p className="text-sm text-stone-500">
                  Have an account?{" "}
                  <Link
                    href="/auth/login"
                    className="font-medium text-emerald-900 underline hover:text-emerald-700"
                  >
                    Sign in
                  </Link>
                </p>
              </div>

              <div className="text-center">
                <Link
                  href="/"
                  className="text-xs font-medium text-stone-500 hover:text-emerald-900"
                >
                  Browse rooms instead
                </Link>
              </div>
            </CardContent>
          </Card>

        ) : (

          /* Booking List */
          <>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <div className="inline-flex w-fit rounded-xl border border-stone-200 bg-white p-1 shadow-2xs">

                <button
                  type="button"
                  onClick={() => setTab("all")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    tab === "all"
                      ? "bg-emerald-900 text-white shadow-2xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  All ({bookings.length})
                </button>

                <button
                  type="button"
                  onClick={() => setTab("active")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    tab === "active"
                      ? "bg-emerald-900 text-white shadow-2xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  Upcoming & Active ({activeCount})
                </button>

                <button
                  type="button"
                  onClick={() => setTab("history")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    tab === "history"
                      ? "bg-emerald-900 text-white shadow-2xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  Past & Cancelled ({historyCount})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">

                {!user && guestLookup.data && (
                  <button
                    type="button"
                    onClick={resetGuestLookup}
                    className="inline-flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-emerald-900"
                  >
                    <Search className="size-4" />
                    Find another booking
                  </button>
                )}

                <Link
                  href="/"
                  className="inline-flex items-center gap-1 text-sm font-medium text-emerald-900 hover:text-emerald-700"
                >
                  <Plus className="size-4" />
                  Reserve another room
                </Link>
              </div>
            </div>

            <PageState
              loading={
                !!user &&
                bookingsQuery.isLoading &&
                !bookingsQuery.data
              }
              error={user ? bookingsQuery.error : null}
            >
              {filteredBookings.length === 0 ? (
                <Card className="border-stone-200/90 bg-white shadow-2xs">
                  <CardContent className="space-y-4 py-14 text-center">

                    <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
                      <Calendar className="size-7" />
                    </div>

                    <div className="space-y-1">
                      <p className="text-base font-semibold text-stone-900">
                        {bookings.length === 0
                          ? "No reservations yet"
                          : "No bookings in this tab"}
                      </p>

                      <p className="mx-auto max-w-md text-sm text-stone-600">
                        {bookings.length === 0
                          ? "You haven't made any reservations yet. Pick your dates on the home page to book a room."
                          : "Switch tabs above to view your other reservations."}
                      </p>
                    </div>

                    <div className="pt-1">
                      <Link href="/">
                        <Button className="bg-emerald-900 hover:bg-emerald-800">
                          Browse Rooms
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

              ) : (

                <div className="space-y-4">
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

                    // Public guest lookup is read-only.
                    // Current backend permits status updates only for staff/admin.
                    const canCancel =
                      isStaff &&
                      (b.status === "Confirmed" ||
                        b.status === "Pending");

                    const meta = statusMeta(b.status);

                    return (
                      <Card
                        key={b.id}
                        className={`overflow-hidden border-stone-200/90 border-l-4 ${meta.accent} bg-white shadow-2xs transition-shadow hover:shadow-md`}
                      >
                        <CardContent className="p-0">
                          <div className="flex flex-col md:flex-row">

                            {/* Room Image */}
                            <div className="relative h-40 w-full shrink-0 bg-stone-100 md:h-auto md:w-48">
                              {room?.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={room.image}
                                  alt={`Room ${room.number} - ${room.type}`}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-emerald-950/5 text-emerald-900/50">
                                  <BedDouble className="size-8" />
                                  <span className="text-xs font-medium">
                                    {room ? room.type : "Riverside Room"}
                                  </span>
                                </div>
                              )}

                              {room && (
                                <span className="absolute bottom-2.5 left-2.5 rounded-md bg-stone-950/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                                  {bdt(room.price)} / night
                                </span>
                              )}
                            </div>

                            {/* Booking Details */}
                            <div className="flex flex-1 flex-col justify-between space-y-4 p-5 sm:p-6">

                              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                <div className="space-y-1.5">

                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
                                    >
                                      {meta.icon}
                                      {b.status}
                                    </span>

                                    <span className="rounded bg-stone-100 px-2 py-0.5 font-mono text-[11px] text-stone-600">
                                      {bookingReference(b)}
                                    </span>
                                  </div>

                                  <h3 className="text-lg font-semibold text-stone-900">
                                    {room
                                      ? `Room ${room.number} · ${room.type} Room`
                                      : `Room ${b.room_id}`}
                                  </h3>

                                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                                    <span>
                                      Guest:{" "}
                                      <b className="text-stone-700">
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
                                  <div className="rounded-xl bg-stone-50 px-3.5 py-2 text-left sm:text-right">
                                    <span className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
                                      Total Stay
                                    </span>

                                    <p className="text-xl font-bold text-emerald-950">
                                      {bdt(total)}
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* Stay Timeline */}
                              <div className="grid grid-cols-1 items-center gap-3 rounded-xl border border-stone-200/80 bg-stone-50/80 p-3.5 sm:grid-cols-[1fr_auto_1fr]">

                                <div>
                                  <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
                                    Check-in
                                  </p>

                                  <p className="mt-0.5 text-sm font-semibold text-stone-900">
                                    {formatDateLabel(b.check_in)}
                                  </p>

                                  <p className="text-[11px] text-stone-500">
                                    From 12:00 PM
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 sm:flex-col sm:gap-1">
                                  <span className="rounded-full bg-emerald-900/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                                    {nightsText(stayNights)}
                                  </span>

                                  <ArrowRight className="hidden size-3.5 text-stone-400 sm:block" />
                                </div>

                                <div className="sm:text-right">
                                  <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
                                    Check-out
                                  </p>

                                  <p className="mt-0.5 text-sm font-semibold text-stone-900">
                                    {formatDateLabel(b.check_out)}
                                  </p>

                                  <p className="text-[11px] text-stone-500">
                                    Until 11:00 AM
                                  </p>
                                </div>
                              </div>

                              {/* Payment Plan & Actions */}
                              <div className="flex flex-col justify-between gap-3 border-t border-stone-100 pt-3.5 sm:flex-row sm:items-center">

                                <div className="space-y-1">
                                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700">
                                    {b.payment_plan === "Advance deposit" ? (
                                      <Wallet className="size-3.5 text-emerald-700" />
                                    ) : (
                                      <Building2 className="size-3.5 text-stone-500" />
                                    )}

                                    <span>
                                      {b.payment_plan}
                                      {b.deposit_method
                                        ? ` · ${b.deposit_method}`
                                        : ""}
                                    </span>
                                  </div>

                                  <p className="text-xs text-stone-500">
                                    {meta.note}
                                  </p>
                                </div>

                                <div className="flex shrink-0 gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setVoucher(b)}
                                    className="border-stone-300 text-stone-700 hover:bg-stone-100"
                                  >
                                    <Printer className="mr-1.5 size-3.5" />
                                    Voucher
                                  </Button>

                                  {canCancel && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      disabled={cancelMutation.isPending}
                                      className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                      onClick={() => setCancelTarget(b)}
                                    >
                                      Cancel
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </PageState>
          </>
        )}
      </main>

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        variant="danger"
        title="Cancel this reservation?"
        message="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmLabel="Yes, cancel booking"
        loadingLabel="Cancelling..."
        isLoading={cancelMutation.isPending}
        onConfirm={() => {
          if (cancelTarget) {
            cancelMutation.mutate(cancelTarget.id);
          }
        }}
        onCancel={() => setCancelTarget(null)}
      />

      {/* Digital Booking Voucher Dialog */}
      <Dialog
        open={!!voucher}
        onOpenChange={(open) => !open && setVoucher(null)}
      >
        <DialogContent className="sm:max-w-md">
          {voucher && (() => {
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
                  <DialogTitle>
                    Reservation Voucher
                  </DialogTitle>
                </DialogHeader>

                <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs">

                  <div className="bg-emerald-900 px-5 py-4 text-white">
                    <div className="flex items-start justify-between gap-2">

                      <div>
                        <p className="text-base font-semibold">
                          Padma Riverside Hotel
                        </p>

                        <p className="mt-0.5 flex items-center gap-1 text-xs text-emerald-200">
                          <MapPin className="size-3" />
                          Station Road, Brahmanbaria · 01711-000111
                        </p>
                      </div>

                      <span className="rounded bg-amber-400 px-2 py-0.5 text-[11px] font-semibold text-emerald-950">
                        {voucher.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 p-5 text-sm">
                    <div className="grid grid-cols-2 gap-y-2.5 text-xs">

                      <span className="text-stone-500">
                        Booking Reference
                      </span>

                      <b className="text-right font-mono text-stone-900">
                        {bookingReference(voucher)}
                      </b>

                      <span className="text-stone-500">
                        Guest Name
                      </span>

                      <b className="text-right text-stone-900">
                        {voucher.guest}
                      </b>

                      <span className="text-stone-500">
                        Phone
                      </span>

                      <b className="text-right text-stone-900">
                        {voucher.phone}
                      </b>

                      <span className="text-stone-500">
                        Room
                      </span>

                      <b className="text-right text-stone-900">
                        {room
                          ? `Room ${room.number} (${room.type})`
                          : voucher.room_id}
                      </b>

                      <span className="text-stone-500">
                        Check-in
                      </span>

                      <b className="text-right text-stone-900">
                        {formatDateLabel(voucher.check_in)} · 12:00 PM
                      </b>

                      <span className="text-stone-500">
                        Check-out
                      </span>

                      <b className="text-right text-stone-900">
                        {formatDateLabel(voucher.check_out)} · 11:00 AM
                      </b>

                      <span className="text-stone-500">
                        Payment Plan
                      </span>

                      <b className="text-right text-stone-900">
                        {voucher.payment_plan}
                        {voucher.deposit_method
                          ? ` (${voucher.deposit_method})`
                          : ""}
                      </b>
                    </div>

                    {total > 0 && (
                      <div className="border-t border-dashed border-stone-300 pt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-stone-600">
                            Total Stay ({nightsText(stayNights)})
                          </span>

                          <span className="text-lg font-bold text-emerald-950">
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
                    className="gap-1.5"
                  >
                    <Printer className="size-4" />
                    Print Voucher
                  </Button>

                  <Button
                    className="bg-emerald-900 hover:bg-emerald-800"
                    onClick={() => setVoucher(null)}
                  >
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
