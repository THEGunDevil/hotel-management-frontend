/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BadgeCheck,
  Ban,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import ConfirmDialog from "@/components/ConfirmDialog";
import { StatusBadge } from "@/components/StatusBadge";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { FilterBar } from "@/components/admin/FilterBar";
import { DateRangePicker } from "@/components/admin/DateRangePicker";
import { LoadingBlock } from "@/components/admin/States";
import { fetchCurrentUser } from "@/lib/authApi";
import { isAdmin as isAdminRole } from "@/lib/permissions";
import { formatDateLabel } from "@/lib/helpers";
import type { AdminUserRow } from "@/lib/adminApi";
import {
  useAdminUser,
  useAdminUsers,
  useBanUser,
  useChangeUserRole,
  useDeleteUser,
  useForceVerifyEmail,
  useForceVerifyPhone,
  useSaveUserNotes,
  useUnbanUser,
} from "@/lib/queries";

const EMPTY_FILTERS = {
  search: "",
  role: "",
  email_verified: "",
  phone_verified: "",
  status: "",
  date_from: "",
  date_to: "",
};

type Action =
  | { type: "role" | "ban" | "unban" | "verify_email" | "verify_phone" | "delete"; user: AdminUserRow };

export default function UsersPage() {
  const [filters, setFilters] = useState<Record<string, string>>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [action, setAction] = useState<Action | null>(null);

  const { data: me } = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
  });
  const canEdit = isAdminRole(me);

  const query = useMemo(
    () => ({
      search: filters.search || undefined,
      role: filters.role || undefined,
      email_verified: filters.email_verified || undefined,
      phone_verified: filters.phone_verified || undefined,
      status: filters.status || undefined,
      date_from: filters.date_from || undefined,
      date_to: filters.date_to || undefined,
      sort,
      page,
      page_size: 10,
    }),
    [filters, sort, page],
  );
  const users = useAdminUsers(query);
  const detail = useAdminUser(selectedId);

  const [roleDraft, setRoleDraft] = useState("guest");
  const [banReason, setBanReason] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!detail.data) return;
    setRoleDraft(detail.data.user.role);
    setBanReason("");
    setNotes(detail.data.user.notes || "");
    // eslint-disable-next-line react-hooks/set-state-in-effect
  }, [detail.data]);

  const changeRole = useChangeUserRole();
  const ban = useBanUser();
  const unban = useUnbanUser();
  const verifyEmail = useForceVerifyEmail();
  const verifyPhone = useForceVerifyPhone();
  const remove = useDeleteUser();
  const saveNotes = useSaveUserNotes();

  const setFilter = (key: string, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const runAction = () => {
    if (!action) return;
    const { type, user } = action;
    const done = (msg: string) => {
      toast.success(msg);
      setAction(null);
    };
    const fail = (e: Error) => toast.error(e.message);
    if (type === "role") {
      changeRole.mutate(
        { id: user.id, role: roleDraft },
        { onSuccess: () => done(`${user.user_name} is now ${roleDraft}.`), onError: fail },
      );
    } else if (type === "ban") {
      ban.mutate(
        { id: user.id, reason: banReason },
        { onSuccess: () => done(`${user.user_name} is banned.`), onError: fail },
      );
    } else if (type === "unban") {
      unban.mutate(user.id, {
        onSuccess: () => done(`${user.user_name} is active again.`),
        onError: fail,
      });
    } else if (type === "verify_email") {
      verifyEmail.mutate(user.id, {
        onSuccess: () => done("Email marked verified."),
        onError: fail,
      });
    } else if (type === "verify_phone") {
      verifyPhone.mutate(user.id, {
        onSuccess: () => done("Phone marked verified."),
        onError: fail,
      });
    } else if (type === "delete") {
      remove.mutate(user.id, {
        onSuccess: () => {
          done(`${user.user_name} deleted.`);
          setSelectedId(null);
        },
        onError: fail,
      });
    }
  };

  const actionLoading =
    changeRole.isPending ||
    ban.isPending ||
    unban.isPending ||
    verifyEmail.isPending ||
    verifyPhone.isPending ||
    remove.isPending;

  const actionText = (() => {
    if (!action) return { title: "", message: "", confirm: "Confirm", danger: false };
    const n = action.user.user_name;
    switch (action.type) {
      case "role":
        return {
          title: `Change role for ${n}?`,
          message: `Their role will change to ${roleDraft}. Their current sessions will be signed out.`,
          confirm: "Change role",
          danger: roleDraft === "guest",
        };
      case "ban":
        return {
          title: `Ban ${n}?`,
          message:
            "They will be signed out and cannot log in or book. Their bookings are kept.",
          confirm: "Ban user",
          danger: true,
        };
      case "unban":
        return {
          title: `Unban ${n}?`,
          message: "The account will be active again.",
          confirm: "Unban",
          danger: false,
        };
      case "verify_email":
        return {
          title: `Force verify email for ${n}?`,
          message: "The email will be marked verified without a code.",
          confirm: "Mark verified",
          danger: false,
        };
      case "verify_phone":
        return {
          title: `Force verify phone for ${n}?`,
          message: "The phone number will be marked verified without a code.",
          confirm: "Mark verified",
          danger: false,
        };
      case "delete":
        return {
          title: `Delete ${n}?`,
          message:
            "This permanently removes the account. Users with bookings cannot be deleted; ban them instead.",
          confirm: "Delete user",
          danger: true,
        };
    }
  })();

  const columns: Column<AdminUserRow>[] = [
    {
      key: "user_name",
      header: "Name",
      sortable: true,
      sortKey: "name",
      render: (u) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-forest-950">{u.user_name}</p>
          <p className="text-xs text-ink-500">{u.phone}</p>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (u) => <span className="text-xs">{u.email || "—"}</span>,
    },
    {
      key: "phone",
      header: "Phone",
      defaultHidden: true,
      render: (u) => u.phone,
    },
    {
      key: "role",
      header: "Role",
      sortable: true,
      sortKey: "role",
      render: (u) => (
        <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold capitalize">
          {u.role}
        </span>
      ),
    },
    {
      key: "verified",
      header: "Verified",
      render: (u) => (
        <div className="flex flex-wrap gap-1">
          <span
            title="Email verified"
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.68rem] font-semibold ${
              u.email_verified ? "bg-forest-50 text-forest-800" : "bg-sand-100 text-ink-500"
            }`}
          >
            <Mail className="size-3" />
            {u.email_verified ? "Yes" : "No"}
          </span>
          <span
            title="Phone verified"
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.68rem] font-semibold ${
              u.phone_verified ? "bg-forest-50 text-forest-800" : "bg-sand-100 text-ink-500"
            }`}
          >
            <Phone className="size-3" />
            {u.phone_verified ? "Yes" : "No"}
          </span>
        </div>
      ),
    },
    {
      key: "is_banned",
      header: "Status",
      render: (u) => <StatusBadge status={u.is_banned ? "Banned" : "Available"} />,
    },
    {
      key: "created_at",
      header: "Joined",
      sortable: true,
      sortKey: "created_at",
      render: (u) => <span className="text-xs">{formatDateLabel(u.created_at)}</span>,
    },
    {
      key: "booking_count",
      header: "Bookings",
      sortable: true,
      sortKey: "bookings",
      render: (u) => <span className="font-semibold">{u.booking_count}</span>,
    },
    {
      key: "last_booking_at",
      header: "Last booking",
      sortable: true,
      sortKey: "last_booking",
      render: (u) => (
        <span className="text-xs">{u.last_booking_at ? formatDateLabel(u.last_booking_at) : "—"}</span>
      ),
    },
  ];

  const d = detail.data;
  const isSelf = !!d && d.user.id === me?.id;

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Management"
        title="Users"
        description="Search accounts, check verification, and manage roles and access. Staff can view this page read-only."
      />

      <FilterBar
        storageKey="users"
        value={filters}
        onChange={(v) => {
          setFilters({ ...EMPTY_FILTERS, ...v });
          setPage(1);
        }}
        onReset={() => {
          setFilters(EMPTY_FILTERS);
          setPage(1);
        }}
      >
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-500/60" />
          <Input
            className="h-9 pl-9"
            placeholder="Search name, email or phone"
            value={filters.search}
            onChange={(e) => setFilter("search", e.target.value)}
            aria-label="Search users"
          />
        </div>
        <Select value={filters.role || "all"} onValueChange={(v) => setFilter("role", !v || v === "all" ? "" : v)}>
          <SelectTrigger className="h-9 w-32" aria-label="Role filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="guest">Guest</SelectItem>
            <SelectItem value="staff">Staff</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.status || "all"} onValueChange={(v) => setFilter("status", !v || v === "all" ? "" : v)}>
          <SelectTrigger className="h-9 w-32" aria-label="Account status filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="banned">Banned</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.email_verified || "all"}
          onValueChange={(v) => setFilter("email_verified", !v || v === "all" ? "" : v)}
        >
          <SelectTrigger className="h-9 w-36" aria-label="Email verified filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Email: any</SelectItem>
            <SelectItem value="true">Email verified</SelectItem>
            <SelectItem value="false">Email not verified</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.phone_verified || "all"}
          onValueChange={(v) => setFilter("phone_verified", !v || v === "all" ? "" : v)}
        >
          <SelectTrigger className="h-9 w-36" aria-label="Phone verified filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Phone: any</SelectItem>
            <SelectItem value="true">Phone verified</SelectItem>
            <SelectItem value="false">Phone not verified</SelectItem>
          </SelectContent>
        </Select>
        <DateRangePicker
          label="Joined"
          idPrefix="users-joined"
          from={filters.date_from}
          to={filters.date_to}
          onChange={(v) => {
            setFilters((f) => ({ ...f, date_from: v.from, date_to: v.to }));
            setPage(1);
          }}
        />
      </FilterBar>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "All users", value: users.data?.counts.total ?? "—" },
          { label: "Admins", value: users.data?.counts.admins ?? "—" },
          { label: "Staff", value: users.data?.counts.staff ?? "—" },
          { label: "Banned", value: users.data?.counts.banned ?? "—" },
        ].map((s) => (
          <div key={s.label} className="admin-surface flex items-center gap-3 p-4">
            <span className="grid size-10 place-items-center rounded-xl bg-forest-50 text-forest-700">
              <Users className="size-4" />
            </span>
            <div>
              <p className="font-display text-2xl font-semibold text-forest-950">{s.value}</p>
              <p className="text-xs font-semibold text-ink-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <DataTable
        columns={columns}
        rows={users.data?.users ?? []}
        rowKey={(u) => u.id}
        loading={users.isLoading}
        error={users.error}
        sort={sort}
        onSortChange={(s) => {
          setSort(s);
          setPage(1);
        }}
        page={page}
        pageSize={10}
        total={users.data?.total ?? 0}
        onPageChange={setPage}
        exportPath="/admin/users/export"
        exportParams={{
          search: query.search,
          role: query.role,
          email_verified: query.email_verified,
          phone_verified: query.phone_verified,
          status: query.status,
          date_from: query.date_from,
          date_to: query.date_to,
          sort,
        }}
        csvName="users.csv"
        emptyTitle="No users match these filters"
        emptyMessage="Try a different search, role or date range."
        onRowClick={(u) => setSelectedId(u.id)}
        toolbar={
          <span className="text-xs font-semibold text-ink-500">
            {users.data?.total ?? 0} users
          </span>
        }
      />

      <Sheet open={!!selectedId} onOpenChange={(o) => !o && setSelectedId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-forest-950/8">
            <SheetTitle>User details</SheetTitle>
          </SheetHeader>
          {detail.isLoading ? (
            <LoadingBlock />
          ) : detail.error ? (
            <p className="p-4 text-sm text-red-600">{(detail.error as Error).message}</p>
          ) : d ? (
            <div className="space-y-5 p-4 pt-0">
              <div className="flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-forest-900 font-bold text-gold-400">
                  {d.user.user_name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-forest-950">{d.user.user_name}</p>
                  <p className="text-xs text-ink-500">
                    {d.user.email || "No email"} · {d.user.phone}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <StatusBadge status={d.user.is_banned ? "Banned" : "Available"} />
                    <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold capitalize">
                      {d.user.role}
                    </span>
                    {d.user.email_verified && (
                      <span className="rounded-full bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-800">
                        Email verified
                      </span>
                    )}
                    {d.user.phone_verified && (
                      <span className="rounded-full bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-800">
                        Phone verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-sand-50 p-3">
                  <p className="font-display text-xl font-semibold">{d.user.booking_count}</p>
                  <p className="text-[0.68rem] font-semibold text-ink-500">Bookings</p>
                </div>
                <div className="rounded-xl bg-sand-50 p-3">
                  <p className="font-display text-xl font-semibold">
                    ৳{d.user.total_spent.toLocaleString("en-BD")}
                  </p>
                  <p className="text-[0.68rem] font-semibold text-ink-500">Total spent</p>
                </div>
                <div className="rounded-xl bg-sand-50 p-3">
                  <p className="font-display text-sm font-semibold">
                    {formatDateLabel(d.user.created_at)}
                  </p>
                  <p className="text-[0.68rem] font-semibold text-ink-500">Joined</p>
                </div>
              </div>

              <section className="space-y-2">
                <h3 className="text-xs font-bold tracking-wider text-ink-500 uppercase">
                  Booking history
                </h3>
                {d.bookings.length === 0 ? (
                  <p className="rounded-xl bg-sand-50 p-3 text-sm text-ink-500">
                    No bookings for this user.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {d.bookings.map((b) => (
                      <li
                        key={b.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-forest-950/8 p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-forest-950">
                            {b.booking_reference} · Room {b.room_number}
                          </p>
                          <p className="text-ink-500">
                            {formatDateLabel(b.check_in)} → {formatDateLabel(b.check_out)}
                          </p>
                        </div>
                        <div className="text-right">
                          <StatusBadge status={b.status} />
                          <p className="mt-1 font-semibold">৳{(b.total + b.extra).toLocaleString("en-BD")}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="space-y-2">
                <Label htmlFor="user-notes" className="text-xs font-bold tracking-wider text-ink-500 uppercase">
                  Admin notes
                </Label>
                <Textarea
                  id="user-notes"
                  rows={3}
                  maxLength={1000}
                  value={notes}
                  disabled={!canEdit}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Only admins can see these notes."
                />
                {canEdit && (
                  <Button
                    size="sm"
                    disabled={saveNotes.isPending || notes === (d.user.notes || "")}
                    onClick={() =>
                      saveNotes.mutate(
                        { id: d.user.id, notes },
                        {
                          onSuccess: () => toast.success("Notes saved."),
                          onError: (e) => toast.error(e.message),
                        },
                      )
                    }
                  >
                    Save notes
                  </Button>
                )}
              </section>

              {canEdit && !isSelf && (
                <section className="space-y-3 rounded-xl border border-forest-950/10 p-3">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-ink-500 uppercase">
                    <UserCog className="size-3.5" /> Admin actions
                  </h3>
                  <div className="flex flex-wrap items-end gap-2">
                    <div className="space-y-1">
                      <Label className="text-[0.68rem] font-semibold text-ink-500">Role</Label>
                      <Select value={roleDraft} onValueChange={(v) => v && setRoleDraft(v)}>
                        <SelectTrigger className="h-9 w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="guest">Guest</SelectItem>
                          <SelectItem value="staff">Staff</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      size="sm"
                      className="h-9"
                      disabled={roleDraft === d.user.role}
                      onClick={() => setAction({ type: "role", user: d.user })}
                    >
                      Change role
                    </Button>
                  </div>

                  {!d.user.is_banned ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="ban-reason" className="text-[0.68rem] font-semibold text-ink-500">
                        Ban reason (optional)
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="ban-reason"
                          className="h-9"
                          maxLength={200}
                          value={banReason}
                          onChange={(e) => setBanReason(e.target.value)}
                          placeholder="Reason for the ban"
                        />
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-9 shrink-0"
                          onClick={() => setAction({ type: "ban", user: d.user })}
                        >
                          <Ban className="size-3.5" /> Ban
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setAction({ type: "unban", user: d.user })}
                    >
                      Unban user
                    </Button>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {!d.user.email_verified && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setAction({ type: "verify_email", user: d.user })}
                      >
                        <BadgeCheck className="size-3.5" /> Verify email
                      </Button>
                    )}
                    {!d.user.phone_verified && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setAction({ type: "verify_phone", user: d.user })}
                      >
                        <ShieldCheck className="size-3.5" /> Verify phone
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-200 text-red-700 hover:bg-red-50"
                      onClick={() => setAction({ type: "delete", user: d.user })}
                    >
                      <Trash2 className="size-3.5" /> Delete user
                    </Button>
                  </div>
                </section>
              )}

              {isSelf && (
                <p className="rounded-xl bg-sand-50 p-3 text-xs text-ink-500">
                  This is your own account. You cannot change your own role, ban or delete it here.
                </p>
              )}
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={!!action}
        title={actionText.title}
        message={actionText.message}
        confirmLabel={actionText.confirm}
        cancelLabel="Cancel"
        loadingLabel="Working…"
        variant={actionText.danger ? "danger" : "default"}
        isLoading={actionLoading}
        onConfirm={runAction}
        onCancel={() => setAction(null)}
      />
    </div>
  );
}
