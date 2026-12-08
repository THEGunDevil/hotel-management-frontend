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
  Search,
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
import { Input } from "@/components/ui/input";
import { PageState } from "@/components/Shell";
import {
  bdt,
  getBookings,
  getRooms,
  nights,
  nightsText,
  setBookingStatus,
} from "@/lib/api";

// Matches the booking shape created by ReserveDialog & lib/api.ts
interface GuestBooking {
  id: string;
  guest: string;
  phone: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  status: string;
  plan?: "Advance deposit" | "Pay at hotel";
  deposit?: number;
  method?: string;
}

export default function MyBookingsPage() {
  const qc = useQueryClient();
  const bookingsQuery = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const roomsQuery = useQuery({ queryKey: ["rooms"], queryFn: getRooms });

  const [phoneQuery, setPhoneQuery] = useState("");
  const [searchedPhone, setSearchedPhone] = useState("");
  const [voucher, setVoucher] = useState<GuestBooking | null>(null);

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => setBookingStatus(id, "Cancelled"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["rooms"] });
    },
  });

  const allBookings = (bookingsQuery.data ?? []) as GuestBooking[];
  const rooms = roomsQuery.data ?? [];

  const normalizePhone = (p: string) => p.replace(/[^0-9]/g, "");

  // Show matching bookings if searched; otherwise show recent bookings on this device/session
  const matchingBookings = allBookings.filter((b) => {
    if (!searchedPhone.trim()) return true;
    const q = searchedPhone.trim().toLowerCase();
    const qDigits = normalizePhone(q);
    return (
      b.guest.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q) ||
      (qDigits.length >= 4 && normalizePhone(b.phone).includes(qDigits))
    );
  });

  const getRoomDetails = (roomId: string) =>
    rooms.find((r) => r.id === roomId);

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

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearchedPhone(phoneQuery);
  }

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      {/* Header Search Section */}
      <section className="bg-emerald-900 px-4 py-10 text-white md:px-10">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-2xl font-semibold md:text-3xl">My Bookings</h1>
          <p className="mt-1 text-sm text-emerald-100">
            Look up your reservation by phone number, guest name, or booking ID to view payment balance and arrival details.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-5 flex flex-col gap-3 rounded-xl bg-white p-3.5 text-stone-900 shadow-lg sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
              <Input
                placeholder="Enter phone number (e.g. 01712-345678) or guest name..."
                className="pl-9"
                value={phoneQuery}
                onChange={(e) => {
                  setPhoneQuery(e.target.value);
                  if (!e.target.value.trim()) setSearchedPhone("");
                }}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="bg-emerald-900 hover:bg-emerald-800">
                Find Booking
              </Button>
              {searchedPhone && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setPhoneQuery("");
                    setSearchedPhone("");
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* Bookings List */}
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 py-10 md:px-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {searchedPhone
              ? `Results for "${searchedPhone}" (${matchingBookings.length})`
              : `Reservations (${matchingBookings.length})`}
          </h2>
          <Link href="/" className="text-sm font-medium text-emerald-900 underline">
            + Book another room
          </Link>
        </div>

        <PageState
          loading={bookingsQuery.isLoading || roomsQuery.isLoading}
          error={bookingsQuery.error || roomsQuery.error}
        >
          {matchingBookings.length === 0 ? (
            <Card>
              <CardContent className="space-y-3 py-12 text-center">
                <Calendar className="mx-auto size-9 text-stone-400" />
                <p className="font-medium text-stone-800">No reservations found</p>
                <p className="mx-auto max-w-md text-sm text-stone-600">
                  {searchedPhone
                    ? "Double-check the phone number or name you used when booking."
                    : "You haven't made any room reservations yet. Pick your dates on the home page to book in a minute."}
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
              {matchingBookings.map((b) => {
                const room = getRoomDetails(b.roomId);
                const stayNights = Math.max(1, nights(b.checkIn, b.checkOut));
                const total = room ? room.price * stayNights : 0;
                const depositPaid = b.deposit ?? 0;
                const dueAtHotel = Math.max(0, total - depositPaid);
                const canCancel =
                  b.status === "Confirmed" || b.status === "Pending";

                return (
                  <Card key={b.id} className="overflow-hidden border-stone-200 bg-white">
                    <CardContent className="space-y-4 pt-6">
                      {/* Top Row: Status + Room Info */}
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(
                                b.status
                              )}`}
                            >
                              {b.status === "Confirmed" && (
                                <CheckCircle2 className="size-3.5" />
                              )}
                              {b.status === "Pending" && (
                                <Clock className="size-3.5" />
                              )}
                              {b.status === "Cancelled" && (
                                <XCircle className="size-3.5" />
                              )}
                              {b.status}
                            </span>
                            <span className="font-mono text-xs text-stone-500">
                              ID: {b.id}
                            </span>
                          </div>

                          <h3 className="text-lg font-semibold text-stone-900">
                            {room
                              ? `Room ${room.number} · ${room.type} Room`
                              : `Room ${b.roomId}`}
                          </h3>

                          <p className="text-sm text-stone-600">
                            <b>{b.checkIn}</b> to <b>{b.checkOut}</b> (
                            {nightsText(stayNights)}) · Guest: <b>{b.guest}</b> (
                            {b.phone})
                          </p>
                        </div>

                        {room && (
                          <div className="text-left sm:text-right">
                            <span className="text-xs text-stone-500">Total Stay</span>
                            <p className="text-lg font-semibold text-stone-900">
                              {bdt(total)}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Payment Plan Summary Strip */}
                      {room && (
                        <div className="grid gap-2 rounded-lg bg-stone-50 p-3 text-xs sm:grid-cols-3">
                          <div className="flex items-center gap-2 text-stone-700">
                            {b.plan === "Advance deposit" ? (
                              <Wallet className="size-4 text-emerald-700" />
                            ) : (
                              <Building2 className="size-4 text-stone-500" />
                            )}
                            <span>
                              Plan: <b>{b.plan ?? "Standard"}</b>
                            </span>
                          </div>
                          <div className="text-emerald-800">
                            Paid online:{" "}
                            <b>
                              {bdt(depositPaid)}
                              {depositPaid > 0 && b.method ? ` (${b.method})` : ""}
                            </b>
                          </div>
                          <div className="text-stone-800 sm:text-right">
                            Due at hotel: <b>{bdt(dueAtHotel)}</b>
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
                        <span className="text-xs text-stone-500">
                          {b.status === "Pending"
                            ? "Front desk will call to confirm your pay-at-hotel request."
                            : "Check-in from 12:00 pm at Station Road reception."}
                        </span>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setVoucher(b)}
                          >
                            <Printer className="mr-1.5 size-3.5" />
                            Voucher
                          </Button>

                          {canCancel && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={cancelMutation.isPending}
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => cancelMutation.mutate(b.id)}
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
      </main>

      {/* Printable / Digital Booking Voucher Dialog */}
      <Dialog open={!!voucher} onOpenChange={(o) => !o && setVoucher(null)}>
        <DialogContent className="sm:max-w-md">
          {voucher && (() => {
            const room = getRoomDetails(voucher.roomId);
            const stayNights = Math.max(1, nights(voucher.checkIn, voucher.checkOut));
            const total = room ? room.price * stayNights : 0;
            const depositPaid = voucher.deposit ?? 0;

            return (
              <div className="space-y-4">
                <DialogHeader>
                  <DialogTitle>Reservation Voucher</DialogTitle>
                </DialogHeader>

                <div className="space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm">
                  <div className="border-b border-stone-200 pb-2">
                    <p className="font-semibold text-emerald-950">
                      Padma Riverside Hotel
                    </p>
                    <p className="text-xs text-stone-500">
                      Station Road, Shahzadpur, Sirajganj · 01711-000111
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
                  </div>

                  {room && (
                    <div className="space-y-1 border-t border-stone-200 pt-2 text-xs">
                      <div className="flex justify-between">
                        <span>Total ({nightsText(stayNights)})</span>
                        <b>{bdt(total)}</b>
                      </div>
                      <div className="flex justify-between text-emerald-700">
                        <span>Advance Paid</span>
                        <b>{bdt(depositPaid)}</b>
                      </div>
                      <div className="flex justify-between text-sm font-semibold text-stone-900">
                        <span>Balance Due at Hotel</span>
                        <span>{bdt(Math.max(0, total - depositPaid))}</span>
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