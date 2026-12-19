"use client";

import { useQuery } from "@tanstack/react-query";
import { Building2, CheckCircle2, Clock, MapPin, Phone, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  bdt,
  dueOf,
  isCountedPayment,
  getBookings,
  getPayments,
  getRooms,
  nights,
  nightsText,
} from "@/lib/api";
import { useSiteSettings } from "@/lib/queries";
import { formatDateLabel } from "@/lib/helpers";

export function Invoice({
  bookingId,
  onClose,
}: {
  bookingId: string;
  onClose: () => void;
}) {
  const site = useSiteSettings();
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });

  const b = bookings.data?.find((x) => x.id === bookingId);
  const room = rooms.data?.find((r) => r.id === b?.room_id);
  const stayNights = b ? Math.max(1, nights(b.check_in, b.check_out)) : 1;

  const paid = (payments.data ?? [])
    .filter((p) => p.booking_id === bookingId && isCountedPayment(p))
    .reduce((s, p) => s + p.amount, 0);

  const deposit = (payments.data ?? [])
    .filter(
      (p) =>
        p.booking_id === bookingId &&
        p.kind === "Deposit" &&
        isCountedPayment(p),
    )
    .reduce((s, p) => s + p.amount, 0);

  const balance = b ? Math.max(0, dueOf(b) - paid) : 0;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="border-b border-forest-950/8 px-6 py-4 pr-12">
          <DialogTitle>Stay invoice</DialogTitle>
        </DialogHeader>

        {!b ? (
          <div className="px-6 py-12 text-center text-sm text-ink-500">
            Preparing invoice…
          </div>
        ) : (
          <div className="space-y-4 px-6 py-5 text-sm">
            {/* Hotel header */}
            <div className="site-grain flex items-start justify-between gap-3 rounded-2xl bg-forest-950 p-4 text-cream-50">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Building2 className="size-4 text-gold-400" />
                  <b className="font-display text-lg font-semibold text-white">
                    {site.hotel_name}
                  </b>
                </div>
                <p className="flex items-center gap-1.5 text-[0.7rem] text-cream-100/70">
                  <MapPin className="size-3 shrink-0 text-gold-400" />
                  {site.address}
                </p>
                <p className="flex items-center gap-1.5 text-[0.7rem] text-cream-100/70">
                  <Phone className="size-3 shrink-0 text-gold-400" />
                  {site.phone}
                </p>
              </div>
              <span className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 font-mono text-[0.7rem] font-semibold text-gold-300">
                #{b.booking_reference}
              </span>
            </div>

            {/* Guest & stay */}
            <div className="rounded-xl border border-forest-950/8 bg-sand-50/70 p-4 text-xs text-ink-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <b className="text-sm font-semibold text-forest-950">
                  {b.guest}
                </b>
                <span className="font-medium text-ink-500">{b.phone}</span>
              </div>
              <p className="mt-1.5 leading-6 text-ink-500">
                Room <b className="text-forest-900">{room?.number}</b> (
                {room?.type}) ·{" "}
                <span className="font-medium text-forest-900">
                  {formatDateLabel(b.check_in)}
                </span>{" "}
                to{" "}
                <span className="font-medium text-forest-900">
                  {formatDateLabel(b.check_out)}
                </span>{" "}
                · {nightsText(stayNights)}
              </p>
            </div>

            {/* Bill breakdown */}
            <div className="overflow-hidden rounded-xl border border-forest-950/8 bg-white">
              <table className="w-full text-xs sm:text-sm">
                <tbody className="divide-y divide-forest-950/6">
                  <tr>
                    <td className="px-4 py-2.5 text-ink-700">
                      Room: {nightsText(stayNights)} ×{" "}
                      {bdt(room?.price ?? 0)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium text-forest-950">
                      {bdt(b.total)}
                    </td>
                  </tr>

                  {!!b.extra && (
                    <tr>
                      <td className="px-4 py-2.5 text-ink-700">
                        Extra: {b.extra_note || "Additional charges"}
                      </td>
                      <td className="px-4 py-2.5 text-right font-medium text-forest-950">
                        {bdt(b.extra)}
                      </td>
                    </tr>
                  )}

                  <tr className="bg-sand-50/70 font-semibold text-forest-950">
                    <td className="px-4 py-2.5">Total</td>
                    <td className="px-4 py-2.5 text-right">{bdt(dueOf(b))}</td>
                  </tr>

                  <tr>
                    <td className="px-4 py-2.5 text-ink-500">Payment plan</td>
                    <td className="px-4 py-2.5 text-right font-medium text-forest-900">
                      {b.payment_plan}
                    </td>
                  </tr>

                  <tr>
                    <td className="px-4 py-2.5 text-ink-500">Paid</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-forest-700">
                      {bdt(paid)}
                    </td>
                  </tr>

                  {deposit > 0 && (
                    <tr>
                      <td className="px-4 py-2 pl-7 text-xs text-ink-500">
                        of which advance deposit
                      </td>
                      <td className="px-4 py-2 text-right text-xs text-ink-500">
                        {bdt(deposit)}
                      </td>
                    </tr>
                  )}

                  <tr className="bg-forest-50/60 font-bold text-forest-950">
                    <td className="px-4 py-2.5">Balance due</td>
                    <td className="px-4 py-2.5 text-right text-base">
                      {bdt(balance)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Status notice */}
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
                balance > 0
                  ? "border-amber-200 bg-amber-50/90 text-amber-950"
                  : "border-forest-200 bg-forest-50/80 text-forest-900"
              }`}
            >
              {balance > 0 ? (
                <Clock className="mt-0.5 size-4 shrink-0 text-amber-700" />
              ) : (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-forest-700" />
              )}
              <p>
                {balance > 0
                  ? `${bdt(balance)} is payable at the hotel.${
                      deposit > 0
                        ? ` The ${bdt(deposit)} advance deposit has already been received.`
                        : ""
                    }`
                  : "This stay is paid in full."}
              </p>
            </div>

            <Button
              className="h-11 w-full rounded-xl"
              variant="outline"
              onClick={() => window.print()}
            >
              <Printer className="size-4" />
              Print invoice
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
