"use client";

import { useQuery } from "@tanstack/react-query";
import { Phone, UserCheck, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { lookupUsers } from "@/lib/adminApi";

export type PickedUser = {
  id: string;
  user_name: string;
  email: string;
  phone: string;
  role: string;
};

export function GuestPicker({
  phone,
  onPhoneChange,
  userName,
  onUserNameChange,
  picked,
  onPick,
}: {
  phone: string;
  onPhoneChange: (v: string) => void;
  userName: string;
  onUserNameChange: (v: string) => void;
  picked: PickedUser | null;
  onPick: (u: PickedUser | null) => void;
}) {
  const q = phone.replace(/[^0-9A-Za-z@.\s]/g, "").trim();
  const { data, isFetching } = useQuery({
    queryKey: ["admin", "lookup", q],
    queryFn: () => lookupUsers(q),
    enabled: q.length >= 3 && !picked,
  });
  const matches = data?.users ?? [];

  return (
    <div className="space-y-3 rounded-xl border border-forest-950/8 bg-sand-50/60 p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="manual-phone" className="text-xs font-semibold text-ink-700">
            Phone
          </Label>
          <div className="relative">
            <Phone className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-500/60" />
            <Input
              id="manual-phone"
              value={phone}
              onChange={(e) => {
                onPhoneChange(e.target.value);
                if (picked) onPick(null);
              }}
              placeholder="01711000111"
              className="pl-9"
              autoComplete="off"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="manual-name" className="text-xs font-semibold text-ink-700">
            Guest name
          </Label>
          <Input
            id="manual-name"
            value={userName}
            onChange={(e) => onUserNameChange(e.target.value)}
            placeholder="Full name"
            autoComplete="off"
          />
        </div>
      </div>

      {picked ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-forest-200 bg-forest-50 px-3 py-2 text-xs">
          <span className="flex min-w-0 items-center gap-2 font-semibold text-forest-800">
            <UserCheck className="size-4 shrink-0" />
            <span className="truncate">
              Linked to {picked.user_name} · {picked.phone}
            </span>
          </span>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label="Unlink user"
            onClick={() => onPick(null)}
          >
            <X className="size-3.5" />
          </Button>
        </div>
      ) : q.length >= 3 ? (
        <div className="space-y-1">
          {isFetching && <p className="text-xs text-ink-500">Searching accounts…</p>}
          {!isFetching && matches.length === 0 && (
            <p className="text-xs text-ink-500">
              No matching account. The booking will be saved as a guest booking.
            </p>
          )}
          {matches.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => {
                onPick(u);
                onPhoneChange(u.phone);
                if (!userName.trim()) onUserNameChange(u.user_name);
              }}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-white"
            >
              <span className="font-semibold text-forest-950">{u.user_name}</span>
              <span className="text-ink-500">
                {u.phone} · {u.role}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
