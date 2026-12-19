"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Ban,
  Mail,
  Pencil,
  Phone,
  Search,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { FilterBar } from "@/components/admin/FilterBar";
import { bdt } from "@/lib/api";
import type { CrmGuest } from "@/lib/adminApi";
import { formatDateLabel } from "@/lib/helpers";
import { fetchCurrentUser } from "@/lib/authApi";
import { isAdmin } from "@/lib/permissions";
import {
  useCrmGuest,
  useCrmGuests,
  useUpdateCrmGuest,
} from "@/lib/queries";

const PAGE_SIZE = 10;

const FILTERS = [
  { value: "all", label: "All guests" },
  { value: "returning", label: "Returning guests" },
  { value: "registered", label: "With account" },
  { value: "blacklisted", label: "Blacklisted" },
];

export default function GuestsCrm() {
  const [params, setParams] = useState({
    search: "",
    filter: "all",
    page: 1,
    page_size: PAGE_SIZE,
  });
  const [detailPhone, setDetailPhone] = useState<string | null>(null);
  const [editPhone, setEditPhone] = useState<string | null>(null);

  const { data: me } = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const admin = isAdmin(me);

  const guests = useCrmGuests({
    search: params.search || undefined,
    filter: params.filter === "all" ? undefined : params.filter,
    page: params.page,
    page_size: params.page_size,
  });

  const columns: Column<CrmGuest>[] = [
    {
      key: "name",
      header: "Guest",
      sortable: false,
      render: (g) => (
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream-100 text-xs font-bold text-forest-900">
            {(g.name || "G").trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-forest-950">
              {g.name || "Unnamed guest"}
            </p>
            <p className="flex items-center gap-1 text-xs text-ink-500">
              <Phone className="size-3" />
              {g.phone}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (g) =>
        g.email ? (
          <span className="inline-flex items-center gap-1 text-xs text-ink-700">
            <Mail className="size-3" />
            {g.email}
          </span>
        ) : (
          <span className="text-xs text-ink-500">—</span>
        ),
    },
    {
      key: "booking_count",
      header: "Bookings",
      render: (g) => (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold text-ink-700">
          {g.booking_count}
          {g.completed_stays > 0 && (
            <span className="text-ink-500">· {g.completed_stays} stayed</span>
          )}
        </span>
      ),
    },
    {
      key: "last_booking_at",
      header: "Last booking",
      render: (g) => (
        <span className="text-xs text-ink-500">
          {g.last_booking_at ? formatDateLabel(g.last_booking_at) : "—"}
        </span>
      ),
    },
    {
      key: "total_spent",
      header: "Total spent",
      render: (g) => (
        <span className="text-sm font-semibold text-forest-950">
          {bdt(g.total_spent)}
        </span>
      ),
    },
    {
      key: "flags",
      header: "Flags",
      render: (g) => (
        <div className="flex flex-wrap gap-1.5">
          {g.is_blacklisted && <StatusBadge status="Blacklisted" />}
          {g.has_account && (
            <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-[0.68rem] font-semibold text-forest-700">
              <UserCheck className="size-3" />
              Account
            </span>
          )}
          {g.notes && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[0.68rem] font-semibold text-amber-800">
              Notes
            </span>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (g) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            size="sm"
            variant="outline"
            className="h-8"
            onClick={(e) => {
              e.stopPropagation();
              setDetailPhone(g.phone);
            }}
          >
            History
          </Button>
          {admin && (
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Edit notes for ${g.name || g.phone}`}
              title="Edit notes and blacklist"
              onClick={(e) => {
                e.stopPropagation();
                setEditPhone(g.phone);
              }}
            >
              <Pencil className="size-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const filters = {
    search: params.search,
    filter: params.filter === "all" ? "" : params.filter,
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Guests & money"
        title="Guests"
        description="Guest profiles built from bookings. Search stays, spending and notes."
      />

      <FilterBar
        storageKey="guests-crm"
        value={filters}
        onChange={(next) =>
          setParams((p) => ({
            ...p,
            search: next.search ?? "",
            filter: next.filter || "all",
            page: 1,
          }))
        }
        onReset={() => setParams((p) => ({ ...p, search: "", filter: "all", page: 1 }))}
      >
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-500/60" />
          <Input
            className="h-9 pl-9"
            placeholder="Search name, phone or email"
            value={params.search}
            onChange={(e) =>
              setParams((p) => ({ ...p, search: e.target.value, page: 1 }))
            }
            aria-label="Search guests"
          />
        </div>
        <Select
          value={params.filter}
          onValueChange={(v) =>
            setParams((p) => ({ ...p, filter: v ?? "all", page: 1 }))
          }
        >
          <SelectTrigger className="h-9 w-44" aria-label="Filter guests">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FILTERS.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterBar>

      <DataTable
        columns={columns}
        rows={guests.data?.guests ?? []}
        rowKey={(g) => g.phone}
        loading={guests.isLoading}
        error={guests.error}
        emptyTitle="No guests found"
        emptyMessage="Guest profiles are created from bookings. Try a different search or filter."
        page={params.page}
        pageSize={PAGE_SIZE}
        total={guests.data?.total ?? 0}
        onPageChange={(page) => setParams((p) => ({ ...p, page }))}
        exportPath="/admin/guests-crm/export"
        exportParams={{
          search: params.search || undefined,
          filter: params.filter === "all" ? undefined : params.filter,
        }}
        csvName="guests.csv"
        onRowClick={(g) => setDetailPhone(g.phone)}
      />

      {detailPhone && (
        <GuestDetailDialog phone={detailPhone} onClose={() => setDetailPhone(null)} />
      )}

      {editPhone && admin && (
        <GuestEditDialog phone={editPhone} onClose={() => setEditPhone(null)} />
      )}
    </div>
  );
}

function GuestDetailDialog({
  phone,
  onClose,
}: {
  phone: string;
  onClose: () => void;
}) {
  const detail = useCrmGuest(phone);
  const bookings = detail.data?.bookings ?? [];

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Stay history · {phone}</DialogTitle>
        </DialogHeader>

        {detail.isLoading ? (
          <p className="py-6 text-center text-sm text-ink-500">Loading…</p>
        ) : detail.error ? (
          <p className="py-6 text-center text-sm text-red-600">
            Could not load guest history.
          </p>
        ) : (
          <div className="space-y-4">
            {detail.data?.is_blacklisted && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <span>This guest is blacklisted. Do not accept new bookings.</span>
              </div>
            )}
            {detail.data?.notes && (
              <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                <p className="mb-1 text-[0.68rem] font-bold tracking-wider uppercase">
                  Notes
                </p>
                {detail.data.notes}
              </div>
            )}
            {bookings.length === 0 ? (
              <div className="rounded-xl bg-sand-50/80 px-5 py-8 text-center">
                <Users className="mx-auto mb-2 size-5 text-ink-500" />
                <p className="text-sm font-semibold text-forest-950">
                  No bookings yet
                </p>
                <p className="mt-1 text-xs text-ink-500">
                  Stays booked with {phone} will appear here.
                </p>
              </div>
            ) : (
              <ul className="max-h-96 divide-y divide-forest-950/8 overflow-y-auto">
                {bookings.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-forest-950">
                        Room {b.room_number || "?"} · {bdt(b.total + b.extra)}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-500">
                        {formatDateLabel(b.check_in)} → {formatDateLabel(b.check_out)}
                        {b.source ? ` · ${b.source}` : ""}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function GuestEditDialog({
  phone,
  onClose,
}: {
  phone: string;
  onClose: () => void;
}) {
  const detail = useCrmGuest(phone);
  const update = useUpdateCrmGuest();
  const [notes, setNotes] = useState<string | null>(null);
  const [blacklisted, setBlacklisted] = useState<boolean | null>(null);

  const notesValue = notes ?? detail.data?.notes ?? "";
  const blacklistValue = blacklisted ?? detail.data?.is_blacklisted ?? false;

  const save = () => {
    update.mutate(
      { phone, notes: notesValue, is_blacklisted: blacklistValue },
      {
        onSuccess: () => {
          toast.success("Guest profile updated.");
          onClose();
        },
        onError: (e: Error) => toast.error(e.message || "Could not save guest."),
      },
    );
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit guest · {phone}</DialogTitle>
        </DialogHeader>

        {detail.isLoading ? (
          <p className="py-6 text-center text-sm text-ink-500">Loading…</p>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="crm-notes">Internal notes</Label>
              <Textarea
                id="crm-notes"
                rows={4}
                placeholder="Allergies, preferences, reminders…"
                value={notesValue}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-forest-950/10 p-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={blacklistValue}
                onChange={(e) => setBlacklisted(e.target.checked)}
              />
              <span>
                <span className="flex items-center gap-1.5 font-semibold text-forest-950">
                  <Ban className="size-3.5 text-red-600" />
                  Blacklist this guest
                </span>
                <span className="mt-0.5 block text-xs text-ink-500">
                  A warning is shown on the guest profile and in new bookings checks.
                </span>
              </span>
            </label>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onClose} disabled={update.isPending}>
                Cancel
              </Button>
              <Button onClick={save} disabled={update.isPending}>
                {update.isPending ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
