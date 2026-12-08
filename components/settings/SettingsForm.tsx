"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, saveSettings } from "@/lib/api";

export function SettingsForm({ initial }: { initial: Settings }) {
  const qc = useQueryClient();
  const [f, setF] = useState(initial);
  const [err, setErr] = useState<Record<string, string>>({});
  const save = useMutation({
    mutationFn: () => saveSettings(f),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["settings"] }); toast.success("Settings saved"); },
  });

  const submit = () => {
    const e: Record<string, string> = {};
    if (f.hotelName.trim().length < 2) e.hotelName = "Enter the hotel name.";
    if (!/^01\d{3}-?\d{6}$/.test(f.phone)) e.phone = "Enter a valid phone number, like 01711-000111.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email.";
    if (f.adminName.trim().length < 2) e.adminName = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(f.adminEmail)) e.adminEmail = "Enter a valid email.";
    if (!Number.isFinite(f.depositPercent) || f.depositPercent < 1 || f.depositPercent > 99)
      e.depositPercent = "Enter a percentage between 1 and 99.";
    setErr(e);
    if (!Object.keys(e).length) save.mutate();
  };

  type TextKey = "hotelName" | "phone" | "email" | "address" | "adminName" | "adminEmail";
  const field = (k: TextKey, label: string) => (
    <div className="space-y-1"><Label>{label}</Label>
      <Input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      {err[k] && <p className="text-xs text-red-600">{err[k]}</p>}</div>
  );

  return (
    <div className="grid max-w-3xl gap-4">
      <Card><CardHeader><CardTitle>Hotel</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">
        {field("hotelName", "Hotel name")}{field("phone", "Phone")}{field("email", "Email")}{field("address", "Address")}
        <div className="space-y-1"><Label>Currency</Label><Input disabled value="BDT (৳ Bangladeshi Taka)" /></div>
      </CardContent></Card>
      <Card><CardHeader><CardTitle>Booking payments</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Advance deposit (%)</Label>
          <Input type="number" min={1} max={99} value={f.depositPercent}
            onChange={(e) => setF({ ...f, depositPercent: e.target.value === "" ? 0 : Number(e.target.value) })} />
          <p className="text-xs text-stone-500">Guests can pay this share when booking. The rest is collected at the hotel.</p>
          {err.depositPercent && <p className="text-xs text-red-600">{err.depositPercent}</p>}
        </div>
      </CardContent></Card>
      <Card><CardHeader><CardTitle>Your profile</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">
        {field("adminName", "Your name")}{field("adminEmail", "Your email")}
      </CardContent></Card>
      <div><Button disabled={save.isPending} onClick={submit}>{save.isPending ? "Saving…" : "Save settings"}</Button></div>
    </div>
  );
}