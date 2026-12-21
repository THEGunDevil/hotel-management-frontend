"use client";

import { byteLength, validAmount } from "@/lib/validation";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Room, RoomInput, RoomStatus, saveRoom } from "@/lib/api";
import { removeRoomImage, uploadRoomImage } from "@/lib/adminApi";

const blank: RoomInput = {
  number: "",
  type: "Double",
  price: 3000,
  capacity: 2,
  status: "Available",
  description: "",
};

const STATUSES: RoomStatus[] = [
  "Available",
  "Occupied",
  "Cleaning",
  "Maintenance",
  "Out of service",
];

export function RoomDialog({
  room,
  onClose,
}: {
  room?: Room;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [f, setF] = useState<RoomInput>(room ? {
    number: room.number,
    type: room.type,
    price: room.price,
    capacity: room.capacity,
    status: room.status,
    description: room.description,
  } : blank);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [removeSaved, setRemoveSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [err, setErr] = useState<Record<string, string>>({});

  const refresh = () => {
    ["rooms", "activities", "dashboard"].forEach((k) =>
      qc.invalidateQueries({ queryKey: [k] }),
    );
    qc.invalidateQueries({ queryKey: ["audit", "logs"] });
    qc.invalidateQueries({ queryKey: ["bookings"] });
  };

  const m = useMutation({
    mutationFn: () => saveRoom({ ...f, id: room?.id }),
  });

  const submit = async () => {
    const e: Record<string, string> = {};
    if (!f.number.trim() || byteLength(f.number.trim()) > 20)
      e.number = "Enter a room number up to 20 bytes.";
    if (!validAmount(f.price, true)) e.price = "Enter a whole amount of 0 or more.";
    if (!validAmount(f.capacity)) e.capacity = "Enter a whole number of at least 1.";
    if (byteLength(f.description?.trim() ?? "") > 500)
      e.description = "Keep the description under 500 bytes.";
    setErr(e);
    if (Object.keys(e).length) return;

    let saved: Room;
    try {
      saved = await m.mutateAsync();
    } catch (error) {
      setErr({ form: (error as Error).message });
      return;
    }
    refresh();

    if (newFile) {
      setUploading(true);
      setProgress(0);
      try {
        await uploadRoomImage(saved.id, newFile, setProgress);
        toast.success(room ? "Room updated and image changed" : "Room added with image");
      } catch (error) {
        refresh();
        setUploading(false);
        setErr({
          form: `The room was saved, but the image upload failed: ${(error as Error).message}`,
        });
        return;
      }
      setUploading(false);
    } else if (removeSaved && room?.image) {
      try {
        await removeRoomImage(saved.id);
        toast.success("Room updated and image removed");
      } catch (error) {
        refresh();
        setErr({
          form: `The room was saved, but the image could not be removed: ${(error as Error).message}`,
        });
        return;
      }
    } else {
      toast.success(room ? "Room updated" : "Room added");
    }
    onClose();
  };

  const field = (
    k: "number" | "price" | "capacity",
    label: string,
    type = "text",
    placeholder = "",
  ) => (
    <div className="space-y-1.5">
      <Label
        htmlFor={`room-${k}`}
        className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
      >
        {label}
      </Label>
      <Input
        id={`room-${k}`}
        type={type}
        min={type === "number" ? 0 : undefined}
        value={f[k]}
        placeholder={placeholder}
        onChange={(e) =>
          setF({
            ...f,
            [k]: type === "number" ? +e.target.value : e.target.value,
          })
        }
        aria-invalid={!!err[k]}
      />
      {err[k] && <p className="text-xs font-medium text-red-600">{err[k]}</p>}
    </div>
  );

  return (
    <Dialog open onOpenChange={(o) => !o && !uploading && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:max-w-xl"
      >
        <DialogHeader>
          <DialogTitle>
            {room ? `Edit room ${room.number}` : "Add room"}
          </DialogTitle>
          <p className="text-sm text-ink-500">
            Room details shown to guests on the public website.
          </p>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          {field("number", "Room number", "text", "e.g. 101")}
          <div className="space-y-1.5">
            <Label
              htmlFor="room-type"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Room type
            </Label>
            <Select
              value={f.type}
              onValueChange={(v) => v && setF({ ...f, type: v })}
            >
              <SelectTrigger id="room-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Single", "Double", "Deluxe", "Family"].map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {field("price", "Price per night (BDT)", "number", "3000")}
          {field("capacity", "Capacity (guests)", "number", "2")}

          <div className="space-y-1.5">
            <Label
              htmlFor="room-status"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Status
            </Label>
            <Select
              value={f.status}
              onValueChange={(v) => setF({ ...f, status: v as RoomStatus })}
            >
              <SelectTrigger id="room-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs font-semibold tracking-wider text-ink-700 uppercase">
              Room image
            </Label>
            <ImageUpload
              imageUrl={removeSaved ? "" : room?.image}
              newFile={newFile}
              onFileChange={(file) => {
                setNewFile(file);
                if (file) setRemoveSaved(false);
              }}
              onRemoveSaved={() => {
                setNewFile(null);
                setRemoveSaved(true);
              }}
              progress={progress}
              uploading={uploading}
              error={err.form}
            />
            <p className="text-xs text-ink-500">
              The new image is uploaded first. The old image is deleted only after the room is saved.
            </p>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label
              htmlFor="room-description"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Description
            </Label>
            <Textarea
              id="room-description"
              aria-invalid={!!err.description}
              value={f.description}
              placeholder="Describe the room, view, bed and bathroom."
              onChange={(e) => setF({ ...f, description: e.target.value })}
            />
            {err.description && <p className="text-xs text-red-600">{err.description}</p>}
          </div>
        </div>

        {err.form && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {err.form}
          </p>
        )}

        <DialogFooter className="sticky -bottom-5 z-10 -mt-5 bg-sand-50">
          <Button variant="outline" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button disabled={m.isPending || uploading} onClick={submit}>
            {m.isPending || uploading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {uploading ? `Uploading ${progress}%` : "Saving…"}
              </>
            ) : room ? (
              "Save changes"
            ) : (
              "Add room"
            )}
          </Button>
        </DialogFooter>
        <DialogClose
          render={
            <Button
              variant="ghost"
              className="fixed top-3 right-3 z-20"
              size="icon-sm"
            />
          }
        >
          <XIcon />
          <span className="sr-only">Close</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
