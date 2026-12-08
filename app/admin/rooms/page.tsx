"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { PageState } from "@/components/Shell";
import { RoomDialog } from "@/components/RoomDialog";
import { Room, bdt } from "@/lib/api";
import { useDeleteRoom, useRooms } from "@/lib/queries";

const tone = { Available: "bg-emerald-100 text-emerald-800", Occupied: "bg-amber-100 text-amber-800", Maintenance: "bg-stone-200 text-stone-700" };

export default function Rooms() {
  const { data, isLoading, error } = useRooms();
  const remove = useDeleteRoom();
  const [edit, setEdit] = useState<Room | "new" | null>(null);
  const [del, setDel] = useState<Room | null>(null);

  const confirmDelete = () => {
    if (!del) return;
    remove.mutate(del.id, {
      onSuccess: () => toast.success("Room deleted"),
      onError: (e) => toast.error(e.message),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Rooms</h1>
        <Button onClick={() => setEdit("new")}><Plus className="mr-1 size-4" />Add room</Button></div>
      <PageState loading={isLoading} error={error} empty={data?.length === 0}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data?.map((r) => (
            <Card key={r.id} className="overflow-hidden pt-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.image} alt={`Room ${r.number}`} className="h-36 w-full bg-stone-200 object-cover" />
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between"><b>Room {r.number} · {r.type}</b><Badge className={tone[r.status]}>{r.status}</Badge></div>
                <p className="text-sm text-stone-600">{r.description}</p>
                <div className="flex items-center justify-between text-sm"><span>{bdt(r.price)} / night · {r.capacity} guests</span>
                  <span className="flex gap-1"><Button size="icon" variant="ghost" aria-label="Edit" onClick={() => setEdit(r)}><Pencil className="size-4" /></Button>
                    <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => setDel(r)}><Trash2 className="size-4 text-red-600" /></Button></span></div>
              </CardContent></Card>))}
        </div>
      </PageState>
      {edit && <RoomDialog key={edit === "new" ? "new" : edit.id} room={edit === "new" ? undefined : edit} onClose={() => setEdit(null)} />}
      <AlertDialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete room {del?.number}?</AlertDialogTitle>
          <AlertDialogDescription>This removes the room permanently. Rooms with active bookings cannot be deleted.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep room</AlertDialogCancel><AlertDialogAction onClick={confirmDelete}>Delete room</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent></AlertDialog>
    </div>);
}