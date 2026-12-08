"use client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageState } from "@/components/Shell";
import { bdt, dueOf, getBookings, getPayments, getRooms, today } from "@/lib/api";

// A row with a label, a bar, and a value. The bar shows size compared with the biggest row.
const BarRow = ({ label, value, max }: { label: string; value: number; max: number }) => (
  <div className="flex items-center gap-3 text-sm">
    <span className="w-24 shrink-0 text-stone-600">{label}</span>
    <div className="h-3 flex-1 rounded bg-stone-100"><div className="h-3 rounded bg-emerald-600" style={{ width: `${max ? (value / max) * 100 : 0}%` }} /></div>
    <span className="w-24 shrink-0 text-right">{bdt(value)}</span>
  </div>
);
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent className="space-y-2">{children}</CardContent></Card>
);

export default function Reports() {
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const b = bookings.data ?? [], p = payments.data ?? [], r = rooms.data ?? [];

  const t = today();
  const days = Array.from({ length: 7 }, (_, i) => new Date(+new Date(t) - i * 864e5).toISOString().slice(0, 10));
  const daily = days.map((d) => ({ label: d.slice(5), value: p.filter((x) => x.date === d).reduce((s, x) => s + x.amount, 0) }));
  const months = [...new Set(p.map((x) => x.date.slice(0, 7)))].sort().reverse();
  const monthly = months.map((m) => ({ label: m, value: p.filter((x) => x.date.startsWith(m)).reduce((s, x) => s + x.amount, 0) }));

  const occupied = r.filter((x) => x.status === "Occupied").length;
  const rate = r.length ? Math.round((occupied / r.length) * 100) : 0;
  const statuses = ["Pending", "Confirmed", "Checked-in", "Checked-out", "Cancelled"];
  const collected = p.reduce((s, x) => s + x.amount, 0);
  const deposits = p.filter((x) => x.kind === "Deposit").reduce((s, x) => s + x.amount, 0);
  const atHotel = p.filter((x) => x.kind === "Payment").reduce((s, x) => s + x.amount, 0);
  const owed = b.filter((x) => x.status !== "Cancelled").reduce((s, x) => s + dueOf(x), 0) - collected;
  const methods = ["Cash", "Card", "Mobile Banking"].map((m) => ({ label: m, value: p.filter((x) => x.method === m).reduce((s, x) => s + x.amount, 0) }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Reports</h1>
      <PageState loading={bookings.isLoading || payments.isLoading || rooms.isLoading} error={bookings.error || payments.error || rooms.error}>
        <div className="grid gap-4 lg:grid-cols-2">
          <Section title="Revenue: last 7 days">{daily.map((d) => <BarRow key={d.label} {...d} max={Math.max(...daily.map((x) => x.value))} />)}</Section>
          <Section title="Revenue by month">
            {monthly.length === 0 ? <p className="text-sm text-stone-500">No payments yet.</p> : monthly.map((m) => <BarRow key={m.label} {...m} max={Math.max(...monthly.map((x) => x.value))} />)}
          </Section>
          <Section title="Occupancy right now">
            <div className="text-3xl font-semibold">{rate}%</div>
            <p className="text-sm text-stone-600">{occupied} of {r.length} rooms are occupied.</p>
          </Section>
          <Section title="Bookings by status">
            {statuses.map((s) => <div key={s} className="flex justify-between text-sm"><span>{s}</span><b>{b.filter((x) => x.status === s).length}</b></div>)}
          </Section>
          <Section title="Payment summary">
            <div className="flex justify-between text-sm"><span>Money received</span><b>{bdt(collected)}</b></div>
            <div className="flex justify-between text-sm"><span>Advance deposits</span><span>{bdt(deposits)}</span></div>
            <div className="flex justify-between text-sm"><span>Collected at hotel</span><span>{bdt(atHotel)}</span></div>
            <div className="flex justify-between text-sm"><span>Still to collect</span><b>{bdt(Math.max(0, owed))}</b></div>
            <div className="border-t pt-2" />
            {methods.map((m) => <div key={m.label} className="flex justify-between text-sm"><span>{m.label}</span><span>{bdt(m.value)}</span></div>)}
          </Section>
        </div>
      </PageState>
    </div>
  );
}