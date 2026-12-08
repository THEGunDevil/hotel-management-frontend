"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Room, RoomStatus, saveRoom } from "@/lib/api";

const blank = { number: "", type: "Double", price: 3000, capacity: 2, status: "Available" as RoomStatus, description: "", image: "" };
export function RoomDialog({ room, onClose }: { room?: Room; onClose: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState<Omit<Room, "id">>(room ?? blank);
  const [err, setErr] = useState<Record<string, string>>({});
  const m = useMutation({
    mutationFn: () => saveRoom({ ...f, id: room?.id }),
    onSuccess: () => { ["rooms", "activities"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); toast.success(room ? "Room updated" : "Room added"); onClose(); },
    onError: (e: Error) => setErr({ number: e.message }),
  });
  const submit = () => {
    const e: Record<string, string> = {};
    if (!f.number.trim()) e.number = "Enter a room number.";
    if (!(f.price > 0)) e.price = "Price must be above 0.";
    if (!(f.capacity >= 1)) e.capacity = "At least 1 guest.";
    setErr(e); if (!Object.keys(e).length) m.mutate();
  };
  const field = (k: "number" | "price" | "capacity" | "image", label: string, type = "text") => (
    <div className="space-y-1"><Label>{label}</Label>
      <Input type={type} value={f[k]} onChange={(e) => setF({ ...f, [k]: type === "number" ? +e.target.value : e.target.value })} />
      {err[k] && <p className="text-xs text-red-600">{err[k]}</p>}</div>);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent><DialogHeader><DialogTitle>{room ? `Edit room ${room.number}` : "Add room"}</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          {field("number", "Room number")}
          <div className="space-y-1"><Label>Room type</Label>
            <Select value={f.type} onValueChange={(v) => v && setF({ ...f, type: v })}>              <SelectContent>{["Single", "Double", "Deluxe", "Family"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
          {field("price", "Price per night (BDT)", "number")}
          {field("capacity", "Capacity (guests)", "number")}
          <div className="col-span-2 space-y-1"><Label>Status</Label>
            <Select value={f.status} onValueChange={(v) => setF({ ...f, status: v as RoomStatus })}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["Available", "Occupied", "Maintenance"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
          <div className="col-span-2">{field("image", "Image URL")}</div>
          <div className="col-span-2 space-y-1"><Label>Description</Label><Textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={onClose}>Cancel</Button><Button disabled={m.isPending} onClick={submit}>{m.isPending ? "Saving…" : "Save room"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>);
}
