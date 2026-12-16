"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileText, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageState } from "@/components/Shell";
import { PaymentDialog } from "@/components/payments/PaymentDialog";
import { Invoice } from "@/components/Invoice";
import { Booking, bdt, dueOf, getBookings, getPayments, getRooms, payStatus } from "@/lib/api";

const tone: Record<string, string> = { Paid: "bg-emerald-100 text-emerald-800", "Partially Paid": "bg-amber-100 text-amber-800", Unpaid: "bg-red-100 text-red-800" };

export default function Payments() {
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const [pay, setPay] = useState<{ b: Booking; balance: number } | null>(null);
  const [invoice, setInvoice] = useState<string | null>(null);

  const pays = payments.data ?? [];
  const roomNo = (id: string) => rooms.data?.find((r) => r.id === id)?.number ?? "?";
  const guestOf = (id: string) => bookings.data?.find((b) => b.id === id)?.guest ?? "Unknown";
  const rows = (bookings.data ?? []).filter((b) => b.status !== "Cancelled").map((b) => {
    const due = dueOf(b), paid = pays.filter((p) => p.booking_id === b.id).reduce((s, p) => s + p.amount, 0);
    return { b, due, paid, balance: due - paid, status: payStatus(due, paid) };
  });
  const depositPaidFor = (bookingId: string) =>
    (payments.data ?? []).filter((p) => p.booking_id === bookingId && p.kind === "Deposit")
      .reduce((sum, p) => sum + p.amount, 0);
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Payments</h1>
      <PageState loading={bookings.isLoading || payments.isLoading} error={bookings.error || payments.error} empty={rows.length === 0}>
        <section className="space-y-3">
          <h2 className="font-semibold">Bookings and balances</h2>
          <div className="overflow-x-auto rounded-md border bg-white"><Table>
            <TableHeader><TableRow><TableHead>Guest</TableHead><TableHead>Room</TableHead><TableHead>Plan</TableHead><TableHead>Total</TableHead><TableHead>Paid</TableHead><TableHead>Balance</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>{rows.map(({ b, due, paid, balance, status }) => (
              <TableRow key={b.id}>
                <TableCell><b>{b.guest}</b></TableCell><TableCell>{roomNo(b.room_id)}</TableCell>
                <TableCell>
                  <div>{b.payment_plan}</div>
                  {b.payment_plan === "Advance deposit" && <div className="text-xs text-stone-500">{bdt(depositPaidFor(b.id) ?? 0)} deposit</div>}
                </TableCell>
                <TableCell>{bdt(due)}</TableCell><TableCell>{bdt(paid)}</TableCell><TableCell>{bdt(balance)}</TableCell>
                <TableCell><Badge className={tone[status]}>{status}</Badge></TableCell>
                <TableCell className="whitespace-nowrap text-right">
                  {balance > 0 && <Button size="sm" onClick={() => setPay({ b, balance })}><Plus className="mr-1 size-4" />Payment</Button>}
                  <Button size="icon" variant="ghost" aria-label="Invoice" onClick={() => setInvoice(b.id)}><FileText className="size-4" /></Button>
                </TableCell>
              </TableRow>))}</TableBody></Table></div>
        </section>

        <section className="space-y-3">
          <h2 className="font-semibold">Payment history</h2>
          {pays.length === 0 ? <p className="text-sm text-stone-500">No payments recorded yet.</p> : (
            <div className="overflow-x-auto rounded-md border bg-white"><Table>
              <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Guest</TableHead><TableHead>Type</TableHead><TableHead>Method</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
              <TableBody>{pays.map((p) => (
                <TableRow key={p.id}><TableCell>{p.date}</TableCell><TableCell>{guestOf(p.booking_id)}</TableCell><TableCell>{p.kind}</TableCell><TableCell>{p.method}</TableCell><TableCell className="text-right">{bdt(p.amount)}</TableCell></TableRow>
              ))}</TableBody></Table></div>)}
        </section>
      </PageState>
      {pay && <PaymentDialog booking={pay.b} balance={pay.balance} onClose={() => setPay(null)} />}
      {invoice && <Invoice bookingId={invoice} onClose={() => setInvoice(null)} />}
    </div>
  );
}