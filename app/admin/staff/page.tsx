"use client";

import { validName, validPhone, validEmail } from "@/lib/validation";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Check,
  Loader2,
  ShieldCheck,
  UserCog,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import ConfirmDialog from "@/components/ConfirmDialog";
import { ErrorState, LoadingBlock } from "@/components/admin/States";
import { formatDateLabel } from "@/lib/helpers";
import { fetchCurrentUser } from "@/lib/authApi";
import { isAdmin, PERMISSION_MATRIX } from "@/lib/permissions";
import {
  useAdminUsers,
  useBanUser,
  useChangeUserRole,
  useCreateStaffUser,
  useUnbanUser,
} from "@/lib/queries";
import type { AdminUserRow } from "@/lib/adminApi";

type PendingAction =
  | { type: "role"; user: AdminUserRow; role: string }
  | { type: "ban"; user: AdminUserRow; reason: string }
  | { type: "unban"; user: AdminUserRow }
  | null;

export default function StaffPage() {
  const { data: me, isLoading: meLoading } = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const admin = isAdmin(me);

  const users = useAdminUsers({ page_size: 100 });
  const createStaff = useCreateStaffUser();
  const changeRole = useChangeUserRole();
  const ban = useBanUser();
  const unban = useUnbanUser();

  const [addOpen, setAddOpen] = useState(false);
  const [pending, setPending] = useState<PendingAction>(null);
  const [form, setForm] = useState({
    user_name: "",
    email: "",
    phone: "",
    password: "",
    role: "staff" as "staff" | "admin",
  });

  if (meLoading) {
    return (
      <div className="admin-page">
        <AdminPageHeader eyebrow="Management" title="Staff" />
        <LoadingBlock />
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="admin-page">
        <AdminPageHeader eyebrow="Management" title="Staff" />
        <div className="admin-surface mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
            <UserCog className="size-5" />
          </span>
          <p className="font-semibold text-forest-950">Admins only</p>
          <p className="text-sm text-ink-500">
            Only administrators can manage staff accounts.
          </p>
        </div>
      </div>
    );
  }

  const team = (users.data?.users ?? []).filter((u) => u.role !== "guest");

  const submitNew = () => {
    if (!validName(form.user_name) || !validEmail(form.email) || !validPhone(form.phone)) {
      toast.error("Enter a valid name, email and phone number.");
      return;
    }
    if (form.password.length < 8 || new TextEncoder().encode(form.password).length > 72) {
      toast.error("Password must be 8 to 72 bytes.");
      return;
    }
    createStaff.mutate(
      {
        user_name: form.user_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
      },
      {
        onSuccess: () => {
          toast.success(`${form.role === "admin" ? "Admin" : "Staff"} account created.`);
          setForm({ user_name: "", email: "", phone: "", password: "", role: "staff" });
          setAddOpen(false);
        },
        onError: (e: Error) => toast.error(e.message || "Could not create the account."),
      },
    );
  };

  const confirmPending = () => {
    if (!pending) return;
    const close = () => setPending(null);
    const fail = (e: Error) => toast.error(e.message || "Action failed.");
    if (pending.type === "role") {
      changeRole.mutate(
        { id: pending.user.id, role: pending.role },
        {
          onSuccess: () => {
            toast.success(
              `${pending.user.user_name} is now ${pending.role === "admin" ? "an admin" : "staff"}.`,
            );
            close();
          },
          onError: fail,
        },
      );
    } else if (pending.type === "ban") {
      ban.mutate(
        { id: pending.user.id, reason: pending.reason },
        {
          onSuccess: () => {
            toast.success(`${pending.user.user_name} banned.`);
            close();
          },
          onError: fail,
        },
      );
    } else {
      unban.mutate(pending.user.id, {
        onSuccess: () => {
          toast.success(`${pending.user.user_name} unbanned.`);
          close();
        },
        onError: fail,
      });
    }
  };

  const busy =
    changeRole.isPending || ban.isPending || unban.isPending;

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Management"
        title="Staff"
        description="Create staff and admin accounts, change roles and block access."
        actions={
          <Button className="h-10" onClick={() => setAddOpen(true)}>
            <UserPlus className="size-4" />
            Add staff
          </Button>
        }
      />

      {users.error ? (
        <ErrorState onRetry={() => users.refetch()} />
      ) : users.isLoading ? (
        <div className="admin-surface">
          <LoadingBlock />
        </div>
      ) : (
        <>
          <div className="admin-surface hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {team.map((u) => {
                  const isSelf = u.id === me?.id;
                  return (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream-100 text-xs font-bold text-forest-900">
                            {(u.user_name || "S").trim().charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-forest-950">
                              {u.user_name}
                              {isSelf && (
                                <span className="ml-2 text-[0.65rem] font-semibold text-ink-500">
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-ink-500">{u.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-ink-500">{u.phone}</TableCell>
                      <TableCell>
                        <Select
                          value={u.role}
                          disabled={busy || isSelf}
                          onValueChange={(v) => {
                            const role = v ?? u.role;
                            if (role === u.role) return;
                            setPending({ type: "role", user: u, role });
                          }}
                        >
                          <SelectTrigger className="h-8 w-28" aria-label="Change role">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="staff">Staff</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-xs text-ink-500">
                        {u.created_at ? formatDateLabel(u.created_at) : "—"}
                      </TableCell>
                      <TableCell>
                        {u.is_banned ? (
                          <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                            Banned
                          </span>
                        ) : (
                          <span className="rounded-full bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-700">
                            Active
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {u.is_banned ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8"
                            disabled={busy}
                            onClick={() => setPending({ type: "unban", user: u })}
                          >
                            Unban
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 border-red-200 text-red-700 hover:bg-red-50"
                            disabled={busy || isSelf}
                            onClick={() =>
                              setPending({
                                type: "ban",
                                user: u,
                                reason: "Access removed by admin",
                              })
                            }
                          >
                            Ban
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {team.map((u) => {
              const isSelf = u.id === me?.id;
              return (
                <article key={u.id} className="admin-surface space-y-3 p-4 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-forest-950">
                        {u.user_name}
                        {isSelf && (
                          <span className="ml-1.5 text-xs font-normal text-ink-500">
                            (you)
                          </span>
                        )}
                      </p>
                      <p className="truncate text-xs text-ink-500">{u.email}</p>
                      <p className="text-xs text-ink-500">{u.phone}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        u.is_banned
                          ? "bg-red-50 text-red-700"
                          : "bg-forest-50 text-forest-700"
                      }`}
                    >
                      {u.is_banned ? "Banned" : u.role}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={u.role}
                      disabled={busy || isSelf}
                      onValueChange={(v) => {
                        const role = v ?? u.role;
                        if (role === u.role) return;
                        setPending({ type: "role", user: u, role });
                      }}
                    >
                      <SelectTrigger className="h-8 w-32" aria-label="Change role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    {u.is_banned ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8"
                        disabled={busy}
                        onClick={() => setPending({ type: "unban", user: u })}
                      >
                        Unban
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 border-red-200 text-red-700 hover:bg-red-50"
                        disabled={busy || isSelf}
                        onClick={() =>
                          setPending({
                            type: "ban",
                            user: u,
                            reason: "Access removed by admin",
                          })
                        }
                      >
                        Ban
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Permission matrix */}
      <section className="admin-surface overflow-hidden">
        <div className="flex items-start gap-3 border-b border-forest-950/8 px-5 py-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
            <ShieldCheck className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-forest-950">
              What each role can do
            </h2>
            <p className="mt-0.5 text-xs text-ink-500">
              Enforced on the server for every request. Staff cannot change roles,
              rooms, settings or payments verification.
            </p>
          </div>
        </div>
        <div className="hidden overflow-x-auto sm:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Area</TableHead>
                <TableHead className="w-24 text-center">Staff</TableHead>
                <TableHead className="w-24 text-center">Admin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PERMISSION_MATRIX.map((row) => (
                <TableRow key={row.area}>
                  <TableCell className="text-sm text-forest-950">{row.area}</TableCell>
                  <TableCell className="text-center">
                    {row.staff ? (
                      <Check
                        className="mx-auto size-4 text-forest-700"
                        aria-label="Allowed"
                      />
                    ) : (
                      <X className="mx-auto size-4 text-red-500" aria-label="Not allowed" />
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {row.admin ? (
                      <Check
                        className="mx-auto size-4 text-forest-700"
                        aria-label="Allowed"
                      />
                    ) : (
                      <X className="mx-auto size-4 text-red-500" aria-label="Not allowed" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <ul className="divide-y divide-forest-950/6 sm:hidden">
          {PERMISSION_MATRIX.map((row) => (
            <li key={row.area} className="flex items-start justify-between gap-3 px-4 py-2.5 text-xs">
              <span className="text-forest-950">{row.area}</span>
              <span className="shrink-0 font-semibold text-ink-500">
                {row.admin ? "Admin" : "—"}
                {row.staff ? " · Staff" : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <Dialog open={addOpen} onOpenChange={(o) => !o && setAddOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add staff account</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="staff-name">Full name</Label>
              <Input
                id="staff-name"
                value={form.user_name}
                onChange={(e) => setForm((f) => ({ ...f, user_name: e.target.value }))}
                placeholder="e.g. Rahim Uddin"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="staff-email">Email</Label>
                <Input
                  id="staff-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="staff@hotel.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="staff-phone">Phone</Label>
                <Input
                  id="staff-phone"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="01XXXXXXXXX"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="staff-password">Temporary password</Label>
                <Input
                  id="staff-password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="At least 8 characters"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="staff-role">Role</Label>
                <Select
                  value={form.role}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, role: v === "admin" ? "admin" : "staff" }))
                  }
                >
                  <SelectTrigger id="staff-role" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Staff</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setAddOpen(false)}
                disabled={createStaff.isPending}
              >
                Cancel
              </Button>
              <Button onClick={submitNew} disabled={createStaff.isPending}>
                {createStaff.isPending && <Loader2 className="size-4 animate-spin" />}
                Create account
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!pending}
        title={
          pending?.type === "role"
            ? "Change role?"
            : pending?.type === "ban"
              ? "Ban this account?"
              : "Unban this account?"
        }
        message={
          pending?.type === "role"
            ? `Change ${pending.user.user_name} to ${pending.role === "admin" ? "Admin" : "Staff"}?`
            : pending?.type === "ban"
              ? `${pending.user.user_name} will be signed out and blocked from the admin portal.`
              : `${pending?.user.user_name ?? "This user"} will be able to sign in again.`
        }
        variant={
          pending?.type === "role" && pending.role === "staff"
            ? "danger"
            : "default"
        }
        confirmLabel={
          pending?.type === "role"
            ? "Change role"
            : pending?.type === "ban"
              ? "Ban account"
              : "Unban"
        }
        isLoading={busy}
        onConfirm={confirmPending}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}
