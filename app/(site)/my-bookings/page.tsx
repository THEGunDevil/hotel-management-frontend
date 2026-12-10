"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Printer,
  Wallet,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  nights,
  nightsText,
  setBookingStatus,
} from "@/lib/api";
import { fetchCurrentUser } from "@/lib/authApi";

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

export default function MyBookingsPage() {
  const qc = useQueryClient();
  const [voucher, setVoucher] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const userQuery = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const user = userQuery.data;
  const isStaff = user?.role === "staff" || user?.role === "admin";

  const bookingsQuery = useQuery({
    queryKey: ["bookings", user?.id ?? user?.phone ?? "none"],
    enabled: !userQuery.isLoading && !!user,
    queryFn: async () => {
      const list = asBookings(await getBookings());
      if (!user || isStaff || !user.phone) return list;
      const mine = digits(user.phone);
      return list.filter((b) => digits(b.phone) === mine);
    },
  });

  const roomsQuery = useQuery({
    queryKey: ["rooms"],
    queryFn: getRooms,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => setBookingStatus(id, "Cancelled"),
    onSuccess: async () => {
      setCancelTarget(null);
      await qc.invalidateQueries({ queryKey: ["bookings"] });
      await qc.invalidateQueries({ queryKey: ["rooms"] });
    },
  });

  const bookings = asBookings(bookingsQuery.data);
  const rooms = Array.isArray(roomsQuery.data) ? roomsQuery.data : [];
  const getRoomDetails = (roomId: string) => rooms.find((r) => r.id === roomId);

  const statusBadge = (status: string) => {
    switch (status) {
      case "Confirmed":
      case "Checked-in":
        return "bg-emerald-100 text-emerald-800";
      case "Pending":
        return "bg-amber-100 text-amber-800";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-stone-100 text-stone-700";
    }
  };
console.log(bookings)
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <section className="bg-emerald-900 px-4 py-10 text-white md:px-10">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-2xl font-semibold md:text-3xl">My Bookings</h1>
          <p className="mt-1 text-sm text-emerald-100">
            {user
              ? `Showing reservations linked to ${user.user_name}${user.phone ? ` (${user.phone})` : ""}.`
              : "Sign in to view and manage your room reservations."}
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 py-10 md:px-10">
        {!userQuery.isLoading && !user ? (
          <Card className="border-stone-200 bg-white">
            <CardContent className="space-y-3 py-12 text-center">
              <Calendar className="mx-auto size-9 text-stone-400" />
              <p className="font-medium text-stone-800">Sign in to see your bookings</p>
              <p className="mx-auto max-w-md text-sm text-stone-600">
                Your bookings are automatically linked to your registered phone number.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Link href="/auth/login">
                  <Button className="bg-emerald-900 hover:bg-emerald-800">Sign in</Button>
                </Link>
                <Link href="/">
                  <Button variant="outline">Browse Rooms</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Your Reservations ({bookings.length})
              </h2>
              <Link href="/" className="text-sm font-medium text-emerald-900 underline">
                + Book another room
              </Link>
            </div>

            <PageState
              loading={userQuery.isLoading || (bookingsQuery.isLoading && !bookingsQuery.data)}
              error={bookingsQuery.error}
            >
              {bookings.length === 0 ? (
                <Card>
                  <CardContent className="space-y-3 py-12 text-center">
                    <Calendar className="mx-auto size-9 text-stone-400" />
                    <p className="font-medium text-stone-800">No reservations yet</p>
                    <p className="mx-auto max-w-md text-sm text-stone-600">
                      You haven&apos;t made any room reservations
                      {user?.phone ? ` with ${user.phone}` : ""}. Pick your dates on the home
                      page to book in a minute.
                    </p>
                    <div className="pt-2">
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
                  {bookings.map((b) => {
                    const room = getRoomDetails(b.roomId);
                    const stayNights = Math.max(1, nights(b.checkIn, b.checkOut));
                    const total =
                      b.total > 0
                        ? b.total + (b.extra ?? 0)
                        : room
                          ? room.price * stayNights
                          : 0;
                    const canCancel = b.status === "Confirmed" || b.status === "Pending";

                    return (
                      <Card key={b.id} className="overflow-hidden border-stone-200 bg-white">
                        <CardContent className="space-y-4 pt-6">
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(b.status)}`}
                                >
                                  {b.status === "Confirmed" && <CheckCircle2 className="size-3.5" />}
                                  {b.status === "Pending" && <Clock className="size-3.5" />}
                                  {b.status === "Cancelled" && <XCircle className="size-3.5" />}
                                  {b.status}
                                </span>
                                <span className="font-mono text-xs text-stone-500">
                                  ID: {b.id.slice(0, 8)}
                                </span>
                              </div>
                              <h3 className="text-lg font-semibold text-stone-900">
                                {room
                                  ? `Room ${room.number} · ${room.type} Room`
                                  : `Room ${b.roomId}`}
                              </h3>
                              <p className="text-sm text-stone-600">
                                <b>{b.checkIn}</b> to <b>{b.checkOut}</b> ({nightsText(stayNights)})
                                {" · "}Guest: <b>{b.guest}</b> ({b.phone})
                              </p>
                            </div>
                            {total > 0 && (
                              <div className="text-left sm:text-right">
                                <span className="text-xs text-stone-500">Total Stay</span>
                                <p className="text-lg font-semibold text-stone-900">{bdt(total)}</p>
                              </div>
                            )}
                          </div>

                          <div className="grid gap-2 rounded-lg bg-stone-50 p-3 text-xs sm:grid-cols-2">
                            <div className="flex items-center gap-2 text-stone-700">
                              {b.paymentPlan === "Advance deposit" ? (
                                <Wallet className="size-4 text-emerald-700" />
                              ) : (
                                <Building2 className="size-4 text-stone-500" />
                              )}
                              <span>
                                Payment Plan: <b>{b.paymentPlan}</b>
                                {b.depositMethod ? ` (${b.depositMethod})` : ""}
                              </span>
                            </div>
                            <div className="text-stone-800 sm:text-right">
                              Total Amount: <b>{bdt(total)}</b>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
                            <span className="text-xs text-stone-500">
                              {b.status === "Pending"
                                ? "Front desk will call to confirm your reservation."
                                : "Check-in from 12:00 pm at Station Road reception."}
                            </span>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => setVoucher(b)}>
                                <Printer className="mr-1.5 size-3.5" />
                                Voucher
                              </Button>
                              {canCancel && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={cancelMutation.isPending}
                                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                  onClick={() => setCancelTarget(b)}
                                >
                                  Cancel Booking
                                </Button>
                              )}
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

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        variant="danger"
        title="Cancel this reservation?"
        message="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmLabel="Yes, cancel booking"
        loadingLabel="Cancelling…"
        isLoading={cancelMutation.isPending}
        onConfirm={() => cancelTarget && cancelMutation.mutate(cancelTarget.id)}
        onCancel={() => setCancelTarget(null)}
      />

      <Dialog open={!!voucher} onOpenChange={(o) => !o && setVoucher(null)}>
        <DialogContent className="sm:max-w-md">
          {voucher &&
            (() => {
              const room = getRoomDetails(voucher.roomId);
              const stayNights = Math.max(1, nights(voucher.checkIn, voucher.checkOut));
              const total =
                voucher.total > 0
                  ? voucher.total + (voucher.extra ?? 0)
                  : room
                    ? room.price * stayNights
                    : 0;

              return (
                <div className="space-y-4">
                  <DialogHeader>
                    <DialogTitle>Reservation Voucher</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm">
                    <div className="border-b border-stone-200 pb-2">
                      <p className="font-semibold text-emerald-950">Padma Riverside Hotel</p>
                      <p className="text-xs text-stone-500">
                        Station Road, Brahmanbaria · 01711-000111
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-y-2 text-xs">
                      <span className="text-stone-500">Booking ID</span>
                      <b className="text-right font-mono">{voucher.id}</b>
                      <span className="text-stone-500">Guest Name</span>
                      <b className="text-right">{voucher.guest}</b>
                      <span className="text-stone-500">Phone</span>
                      <b className="text-right">{voucher.phone}</b>
                      <span className="text-stone-500">Room</span>
                      <b className="text-right">
                        {room ? `Room ${room.number} (${room.type})` : voucher.roomId}
                      </b>
                      <span className="text-stone-500">Check-in</span>
                      <b className="text-right">{voucher.checkIn} (12:00 pm)</b>
                      <span className="text-stone-500">Check-out</span>
                      <b className="text-right">{voucher.checkOut} (11:00 am)</b>
                      <span className="text-stone-500">Payment Plan</span>
                      <b className="text-right">{voucher.paymentPlan}</b>
                    </div>
                    {total > 0 && (
                      <div className="border-t border-stone-200 pt-2 text-xs">
                        <div className="flex justify-between text-sm font-semibold text-stone-900">
                          <span>Total ({nightsText(stayNights)})</span>
                          <span>{bdt(total)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => window.print()}>
                      Print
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