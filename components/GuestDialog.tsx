"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Guest, saveGuest } from "@/lib/api";

export function GuestDialog({ guest, onClose }: { guest?: Guest; onClose: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ name: guest?.name ?? "", phone: guest?.phone ?? "", email: guest?.email ?? "", address: guest?.address ?? "" });
  const [err, setErr] = useState<Record<string, string>>({});

  const save = useMutation({
    mutationFn: () => saveGuest({ ...f, id: guest?.id }),
    onSuccess: () => {
      ["guests", "activities"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      toast.success(guest ? "Guest updated" : "Guest added");
      onClose();
    },
    onError: (e: Error) => setErr({ phone: e.message }),
  });

  // Check the form. Only save if there are no errors.
  const submit = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = "Enter the guest's name.";
    if (!/^01\d{3}-?\d{6}$/.test(f.phone)) e.phone = "Enter a valid phone number, like 01712-345678.";
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email, or leave it empty.";
    setErr(e);
    if (!Object.keys(e).length) save.mutate();
  };

  const field = (k: keyof typeof f, label: string) => (
    <div className="space-y-1">
      <Label>{label}</Label>
      <Input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      {err[k] && <p className="text-xs text-red-600">{err[k]}</p>}
    </div>
  );

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{guest ? "Edit guest" : "Add guest"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          {field("name", "Full name")}
          {field("phone", "Phone")}
          {field("email", "Email (optional)")}
          {field("address", "Address")}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={save.isPending} onClick={submit}>{save.isPending ? "Saving…" : "Save guest"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
