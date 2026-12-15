"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  depositOf,
} from "@/lib/api";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PageState } from "@/components/Shell";
import { BookingDialog } from "@/components/BookingDialog";
import {
  Booking,
  BookingStatus,
  bdt,
  getBookings,
  getPayments,
  getRooms,
  setBookingStatus,
} from "@/lib/api";

const statuses: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Checked-in",
  "Checked-out",
  "Cancelled",
];
export default function Bookings() {
  const qc = useQueryClient();
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [cancel, setCancel] = useState<Booking | null>(null);
const m = useMutation({
  mutationFn: (v: { id: string; s: BookingStatus }) =>
    setBookingStatus(v.id, v.s),

  onSuccess: (_, v) => {
    ["bookings", "rooms", "activities"].forEach((k) =>
      qc.invalidateQueries({ queryKey: [k] }),
    );

    toast.success(`Marked ${v.s}`);
  },

  onError: (error) => {
    toast.error(
      error instanceof Error
        ? error.message
        : "Failed to update booking status",
    );
    console.log(error);
    
  },
});
  const num = (id: string) =>
    rooms.data?.find((r) => r.id === id)?.number ?? "?";
  const paidFor = (id: string) =>
    (payments.data ?? [])
      .filter((p) => p.bookingId === id)
      .reduce((s, p) => s + p.amount, 0);
  const rows = (bookings.data ?? []).filter(
    (b) =>
      (filter === "all" || b.status === filter) &&
      `${b.guest} ${b.phone} ${num(b.room_id)}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Bookings</h1>
        <Button onClick={() => setOpen(true)}>
          <Plus className="mr-1 size-4" />
          New booking
        </Button>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 size-4 text-stone-400" />
          <Input
            className="pl-9"
            placeholder="Search by guest, phone or room"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v ?? "all")}>
          <SelectTrigger className="sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {statuses.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <PageState
        loading={bookings.isLoading || payments.isLoading}
        error={bookings.error || payments.error}
        empty={!rows.length}
      >
        <div className="overflow-x-auto rounded-md border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guest</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Stay</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((b) => {
                const balance = b.total + (b.extra ?? 0) - paidFor(b.id);
                return (
                  <TableRow key={b.id}>
                    <TableCell>
                      <b>{b.guest}</b>
                      <div className="text-xs text-stone-500">{b.phone}</div>
                    </TableCell>
                    <TableCell>{num(b.room_id)}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {b.check_in} to {b.check_out}
                    </TableCell>
                    <TableCell>{bdt(b.total)}</TableCell>
                    <TableCell>
                      <div className="text-sm">{b.payment_plan}</div>
                      <div className="text-xs text-stone-500">
                        {balance <= 0
                          ? "Paid in full"
                          : b.payment_plan === "Advance deposit"
                            ? `${bdt(depositOf(payments.data ?? [], b.id))} deposit · ${bdt(balance)} balance`
                            : `No deposit · ${bdt(balance)} due at hotel`}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={b.status}
                        onValueChange={(s) =>
                          s === "Cancelled"
                            ? setCancel(b)
                            : m.mutate({ id: b.id, s: s as BookingStatus })
                        }
                      >
                        <SelectTrigger className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {statuses.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </PageState>
      {open && <BookingDialog onClose={() => setOpen(false)} />}
      <AlertDialog open={!!cancel} onOpenChange={(o) => !o && setCancel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Cancel booking for {cancel?.guest}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              The room becomes available for those dates again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep booking</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                cancel && m.mutate({ id: cancel.id, s: "Cancelled" })
              }
            >
              Cancel booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
