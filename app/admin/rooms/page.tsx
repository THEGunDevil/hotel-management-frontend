"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  BedDouble,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ConfirmDialog from "@/components/ConfirmDialog";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { Pagination } from "@/components/Pagination";
import { PageState } from "@/components/Shell";
import { StatusBadge } from "@/components/StatusBadge";
import { RoomDialog } from "@/components/RoomDialog";
import { Room, RoomStatus, bdt } from "@/lib/api";
import { fetchCurrentUser } from "@/lib/authApi";
import { isAdmin } from "@/lib/permissions";
import { useDeleteRoom, useRooms, useUpdateRoomStatus } from "@/lib/queries";

const ROOM_STATUSES: RoomStatus[] = [
  "Available",
  "Occupied",
  "Cleaning",
  "Maintenance",
  "Out of service",
];

export default function Rooms() {
  const { data, isLoading, error } = useRooms();
  const remove = useDeleteRoom();
  const setRoomStatus = useUpdateRoomStatus();
  // False on the server and during hydration, true after mount.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const { data: me } = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60_000,
    retry: false,
  });
  // Keep the initial render identical to the server render: the server cannot
  // resolve the signed-in user, so admin-gated UI must not appear until mount.
  const admin = mounted && isAdmin(me);
  const [edit, setEdit] = useState<Room | "new" | null>(null);
  const [del, setDel] = useState<Room | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const all = data ?? [];
  const rows = all.filter(
    (r) =>
      (status === "all" || r.status === status) &&
      `${r.number} ${r.type} ${r.description}`
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const PAGE_SIZE = 9;
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pagedRows = rows.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const confirmDelete = () => {
    if (!del) return;
    remove.mutate(del.id, {
      onSuccess: () => {
        toast.success("Room deleted");
        setDel(null);
      },
      onError: (e) => toast.error(e.message),
    });
  };

  const stats = [
    {
      label: "Total rooms",
      value: all.length,
      icon: BedDouble,
      tone: "bg-forest-50 text-forest-700",
    },
    {
      label: "Available",
      value: all.filter((r) => r.status === "Available").length,
      icon: BedDouble,
      tone: "bg-forest-50 text-forest-700",
    },
    {
      label: "Occupied",
      value: all.filter((r) => r.status === "Occupied").length,
      icon: Users,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Maintenance",
      value: all.filter((r) => r.status === "Maintenance").length,
      icon: Wrench,
      tone: "bg-sand-100 text-ink-700",
    },
  ];

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Front desk"
        title="Rooms"
        description="Manage room details, nightly rates and availability status."
        actions={
          admin ? (
            <Button onClick={() => setEdit("new")} className="h-10">
              <Plus className="size-4" />
              Add room
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="admin-surface flex items-center gap-4 p-4">
            <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}>
              <Icon className="size-5" />
            </span>
            <div>
              <p className="font-display text-2xl font-semibold text-forest-950">
                {value}
              </p>
              <p className="text-xs font-semibold text-ink-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
          <Input
            className="h-10 pl-10"
            placeholder="Search by room number, type or description"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            aria-label="Search rooms"
          />
        </div>
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="h-10 sm:w-44" aria-label="Filter by room status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="Available">Available</SelectItem>
            <SelectItem value="Occupied">Occupied</SelectItem>
            <SelectItem value="Cleaning">Cleaning</SelectItem>
            <SelectItem value="Maintenance">Maintenance</SelectItem>
            <SelectItem value="Out of service">Out of service</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <PageState loading={isLoading} error={error}>
        {all.length === 0 ? (
          <div className="admin-surface flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-forest-50 text-forest-700">
              <BedDouble className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="font-semibold text-forest-950">No rooms yet</p>
              <p className="text-sm text-ink-500">
                Add your first room so guests can start booking.
              </p>
            </div>
            {admin && (
              <Button onClick={() => setEdit("new")} className="mt-1">
                <Plus className="size-4" />
                Add room
              </Button>
            )}
          </div>
        ) : rows.length === 0 ? (
          <div className="admin-surface flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
              <Search className="size-5" />
            </span>
            <p className="font-semibold text-forest-950">
              No rooms match your filters
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setQ("");
                setStatus("all");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {pagedRows.map((r) => (
              <article
                key={r.id}
                className="admin-surface group flex flex-col overflow-hidden"
              >
                <div className="relative h-40 bg-sand-200">
                  {r.image ? (
                    <Image
                      src={r.image}
                      alt={`Room ${r.number} – ${r.type}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-forest-700/40">
                      <BedDouble className="size-10" />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-full bg-forest-950/80 px-3 py-1 text-[0.68rem] font-bold tracking-wider text-cream-50 uppercase backdrop-blur-sm">
                    Room {r.number}
                  </span>
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={r.status} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-xl font-semibold text-forest-950">
                      {r.type} Room
                    </h2>
                    <p className="shrink-0 text-right">
                      <span className="font-display text-lg font-semibold text-forest-950">
                        {bdt(r.price)}
                      </span>
                      <span className="block text-[0.65rem] text-ink-500">
                        per night
                      </span>
                    </p>
                  </div>

                  <p className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-6 text-ink-500">
                    {r.description || "No description added yet."}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-forest-950/8 pt-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-ink-700">
                      <Users className="size-3.5" />
                      Sleeps {r.capacity}
                    </span>
                    {admin && (
                      <div className="flex gap-1">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Edit room ${r.number}`}
                          title="Edit room"
                          onClick={() => setEdit(r)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Delete room ${r.number}`}
                          title="Delete room"
                          className="hover:bg-red-50 hover:text-red-600"
                          onClick={() => setDel(r)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-forest-950/8 pt-3">
                    <span className="text-[0.68rem] font-semibold text-ink-500">
                      Housekeeping status
                    </span>
                    <Select
                      value={r.status}
                      onValueChange={(v) => {
                        if (!v || v === r.status) return;
                        setRoomStatus.mutate(
                          { id: r.id, status: v as RoomStatus },
                          {
                            onSuccess: () => toast.success(`Room ${r.number} set to ${v}.`),
                            onError: (e) => toast.error(e.message),
                          },
                        );
                      }}
                    >
                      <SelectTrigger className="h-8 w-40" aria-label={`Status for room ${r.number}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROOM_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <Pagination
            page={currentPage}
            pageSize={PAGE_SIZE}
            total={rows.length}
            itemLabel="rooms"
            onPageChange={setPage}
          />
          </>
        )}
      </PageState>

      {edit && (
        <RoomDialog
          key={edit === "new" ? "new" : edit.id}
          room={edit === "new" ? undefined : edit}
          onClose={() => setEdit(null)}
        />
      )}

      <ConfirmDialog
        open={!!del}
        variant="danger"
        title={`Delete room ${del?.number}?`}
        message="This removes the room permanently. Rooms with active bookings cannot be deleted."
        confirmLabel="Delete room"
        cancelLabel="Keep room"
        loadingLabel="Deleting…"
        isLoading={remove.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setDel(null)}
      />
    </div>
  );
}
