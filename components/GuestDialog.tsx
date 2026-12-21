"use client";

import { validName, validPhone, validEmail } from "@/lib/validation";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Guest, saveGuest } from "@/lib/api";

export function GuestDialog({
  guest,
  onClose,
}: {
  guest?: Guest;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [f, setF] = useState({
    name: guest?.name ?? "",
    phone: guest?.phone ?? "",
    email: guest?.email ?? "",
    address: guest?.address ?? "",
  });
  const [err, setErr] = useState<Record<string, string>>({});

  const save = useMutation({
    mutationFn: () => saveGuest({ ...f, id: guest?.id }),
    onSuccess: () => {
      ["guests", "activities"].forEach((k) =>
        qc.invalidateQueries({ queryKey: [k] }),
      );
      toast.success(guest ? "Guest updated" : "Guest added");
      onClose();
    },
    onError: (e: Error) => setErr({ form: e.message }),
  });

  // Check the form. Only save if there are no errors.
  const submit = () => {
    const e: Record<string, string> = {};
    if (!validName(f.name)) e.name = "Enter the guest's name.";
    if (!validPhone(f.phone))
      e.phone = "Enter a valid phone number, like 01712-345678.";
    if (f.email.trim() && !validEmail(f.email))
      e.email = "Enter a valid email, or leave it empty.";
    setErr(e);
    if (!Object.keys(e).length) save.mutate();
  };

  const field = (
    k: "name" | "phone" | "email" | "address",
    label: string,
    type = "text",
    placeholder = "",
  ) => (
    <div className="space-y-1.5">
      <Label
        htmlFor={`guest-${k}`}
        className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
      >
        {label}
      </Label>
      <Input
        id={`guest-${k}`}
        type={type}
        value={f[k]}
        placeholder={placeholder}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
        aria-invalid={!!err[k]}
      />
      {err[k] && <p className="text-xs font-medium text-red-600">{err[k]}</p>}
    </div>
  );

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{guest ? "Edit guest" : "Add guest"}</DialogTitle>
          <p className="text-sm text-ink-500">
            Contact details help the front desk reach the guest about a stay.
          </p>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            {field("name", "Full name", "text", "Guest's full name")}
          </div>
          {field("phone", "Phone", "tel", "01712-345678")}
          {field("email", "Email (optional)", "email", "guest@example.com")}
          <div className="sm:col-span-2">
            {field("address", "Address", "text", "Village, upazila, district")}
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

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={save.isPending} onClick={submit}>
            {save.isPending ? "Saving…" : guest ? "Save changes" : "Add guest"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
