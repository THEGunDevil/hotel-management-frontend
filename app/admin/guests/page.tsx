"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { History, Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageState } from "@/components/Shell";
import { GuestDialog } from "@/components/GuestDialog";
import { Guest, bdt, getBookings, getGuests, getRooms } from "@/lib/api";

export default function Guests() {
  const guests = useQuery({ queryKey: ["guests"], queryFn: getGuests });
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Guest | "new" | null>(null);
  const [history, setHistory] = useState<Guest | null>(null);

  // Search by name or phone
  const rows = (guests.data ?? []).filter((g) =>
    `${g.name} ${g.phone}`.toLowerCase().includes(q.toLowerCase()),
  );
  // A guest's bookings are the ones with the same phone number
  const stays = (g: Guest) =>
    (bookings.data ?? []).filter((b) => b.phone === g.phone);
  const roomNo = (id: string) =>
    rooms.data?.find((r) => r.id === id)?.number ?? "?";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Guests</h1>
        <Button onClick={() => setEdit("new")}>
          <Plus className="mr-1 size-4" />
          Add guest
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 size-4 text-stone-400" />
        <Input
          className="pl-9"
          placeholder="Search by name or phone"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <PageState
        loading={guests.isLoading}
        error={guests.error}
        empty={!rows.length}
      >
        <div className="overflow-x-auto rounded-md border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Stays</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((g) => (
                <TableRow key={g.id}>
                  <TableCell>
                    <b>{g.name}</b>
                    <div className="text-xs text-stone-500">
                      {g.email || "No email"}
                    </div>
                  </TableCell>
                  <TableCell>{g.phone}</TableCell>
                  <TableCell className="max-w-56 truncate">
                    {g.address}
                  </TableCell>
                  <TableCell>{stays(g).length}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Booking history"
                      onClick={() => setHistory(g)}
                    >
                      <History className="size-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Edit guest"
                      onClick={() => setEdit(g)}
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </PageState>

      {edit && (
        <GuestDialog
          key={edit === "new" ? "new" : edit.id}
          guest={edit === "new" ? undefined : edit}
          onClose={() => setEdit(null)}
        />
      )}

      <Dialog open={!!history} onOpenChange={(o) => !o && setHistory(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{history?.name}: booking history</DialogTitle>
          </DialogHeader>
          {history && stays(history).length === 0 ? (
            <p className="text-sm text-stone-500">
              No bookings yet for this guest.
            </p>
          ) : (
            <ul className="divide-y text-sm">
              {history &&
                stays(history).map((b) => (
                  <li key={b.id} className="flex justify-between py-2">
                    <span>
                      Room {roomNo(b.roomId)}
                      <br />
                      <span className="text-stone-500">
                        {b.check_in} to {b.check_out}
                      </span>
                    </span>
                    <span className="text-right">
                      {bdt(b.total)}
                      <br />
                      <span className="text-stone-500">{b.status}</span>
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
