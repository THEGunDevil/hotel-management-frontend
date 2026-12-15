"use client";

import { useQuery } from "@tanstack/react-query";
import { Building2, CheckCircle2, Clock, Printer } from "lucide-react";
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
  getBookings,
  getPayments,
  getRooms,
  getSettings,
  nights,
  nightsText,
} from "@/lib/api";
import { formatDateLabel } from "@/lib/helpers";

export function Invoice({
  bookingId,
  onClose,
}: {
  bookingId: string;
  onClose: () => void;
}) {
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });

  const b = bookings.data?.find((x) => x.id === bookingId);
  const room = rooms.data?.find((r) => r.id === b?.room_id);
  const stayNights = b ? Math.max(1, nights(b.check_in, b.check_out)) : 1;

  const paid = (payments.data ?? [])
    .filter((p) => p.bookingId === bookingId)
    .reduce((s, p) => s + p.amount, 0);

  const deposit = (payments.data ?? [])
    .filter((p) => p.bookingId === bookingId && p.kind === "Deposit")
    .reduce((s, p) => s + p.amount, 0);

  const balance = b ? Math.max(0, dueOf(b) - paid) : 0;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg rounded-2xl border-stone-200 bg-white p-0 text-stone-900 sm:max-w-lg">
        <DialogHeader className="border-b border-stone-100 px-6 py-4">
          <DialogTitle className="text-base font-bold text-stone-950">
            Stay Invoice
          </DialogTitle>
        </DialogHeader>

        {!b || !settings.data ? (
          <div className="px-6 py-10 text-center text-sm text-stone-500">
            Loading invoice…
          </div>
        ) : (
          <div className="space-y-4 px-6 py-5 text-sm">
            {/* Hotel Header */}
            <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-950/15 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 p-4 text-white">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Building2 className="size-4 text-amber-300" />
                  <b className="text-base font-bold">
                    {settings.data.hotelName}
                  </b>
                </div>
                <p className="text-xs text-emerald-100/85">
                  {settings.data.address} · {settings.data.phone}
                </p>
              </div>
              <span className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-300">
                #{b?.booking_reference}
              </span>
            </div>

            {/* Guest & Stay Info */}
            <div className="rounded-xl border border-stone-200/80 bg-stone-50/80 p-3.5 text-xs text-stone-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <b className="text-sm font-semibold text-stone-950">
                  {b.guest}
                </b>
                <span className="font-medium text-stone-600">{b.phone}</span>
              </div>
              <p className="mt-1.5 text-stone-600">
                Room <b className="text-stone-800">{room?.number}</b> (
                {room?.type}) ·{" "}
                <span className="font-medium text-stone-800">
                  {formatDateLabel(b.check_in)}
                </span>{" "}
                to{" "}
                <span className="font-medium text-stone-800">
                  {formatDateLabel(b.check_out)}
                </span>
              </p>
            </div>

            {/* Bill Breakdown */}
            <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-white">
              <table className="w-full text-xs sm:text-sm">
                <tbody className="divide-y divide-stone-100">
                  <tr>
                    <td className="px-4 py-2.5 text-stone-700">
                      Room: {nightsText(stayNights)} × {bdt(room?.price ?? 0)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium text-stone-900">
                      {bdt(b.total)}
                    </td>
                  </tr>

                  {!!b.extra && (
                    <tr>
                      <td className="px-4 py-2.5 text-stone-700">
                        Extra: {b.extra_note || "Additional charges"}
                      </td>
                      <td className="px-4 py-2.5 text-right font-medium text-stone-900">
                        {bdt(b.extra)}
                      </td>
                    </tr>
                  )}

                  <tr className="bg-stone-50/60 font-semibold text-stone-950">
                    <td className="px-4 py-2.5">Total</td>
                    <td className="px-4 py-2.5 text-right">{bdt(dueOf(b))}</td>
                  </tr>

                  <tr>
                    <td className="px-4 py-2.5 text-stone-600">Payment plan</td>
                    <td className="px-4 py-2.5 text-right font-medium text-stone-800">
                      {b.payment_plan}
                    </td>
                  </tr>

                  <tr>
                    <td className="px-4 py-2.5 text-stone-600">Paid</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-emerald-800">
                      {bdt(paid)}
                    </td>
                  </tr>

                  {deposit > 0 && (
                    <tr>
                      <td className="px-4 py-2 pl-7 text-xs text-stone-500">
                        of which advance deposit
                      </td>
                      <td className="px-4 py-2 text-right text-xs text-stone-500">
                        {bdt(deposit)}
                      </td>
                    </tr>
                  )}

                  <tr className="bg-emerald-50/40 font-bold text-stone-950">
                    <td className="px-4 py-2.5">Balance due</td>
                    <td className="px-4 py-2.5 text-right text-base text-emerald-950">
                      {bdt(balance)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Status Notice */}
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
                balance > 0
                  ? "border-amber-200 bg-amber-50/90 text-amber-950"
                  : "border-emerald-200 bg-emerald-50/90 text-emerald-950"
              }`}
            >
              {balance > 0 ? (
                <Clock className="mt-0.5 size-4 shrink-0 text-amber-700" />
              ) : (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" />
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
              className="h-11 w-full rounded-xl border-stone-300 font-semibold text-stone-800 hover:bg-stone-100"
              variant="outline"
              onClick={() => window.print()}
            >
              <Printer className="mr-2 size-4" />
              Print invoice
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
