"use client";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import * as api from "./api";
import * as adminApi from "./adminApi";
import type { AvailabilityQuery, PublicSettings } from "./api";
import type { AdminUsersQuery } from "./adminApi";
import { DEFAULT_SITE_SETTINGS } from "./siteSettings";

// ---------- Query keys: one list, so nothing is typed twice ----------
export const keys = {
  rooms: ["rooms"] as const,
  availableRooms: (q: AvailabilityQuery) =>
    ["rooms", "available", q.check_in, q.check_out, q.guests] as const,
  bookings: ["bookings"] as const,
  guests: ["guests"] as const,
  payments: ["payments"] as const,
  settings: ["settings"] as const,
  publicSettings: ["settings", "public"] as const,
  activities: ["activities"] as const,
  adminUsers: ["admin", "users"] as const,
  adminUser: (id: string) => ["admin", "users", id] as const,
  dashboard: ["dashboard"] as const,
  calendar: (from: string, to: string) => ["calendar", from, to] as const,
  calendarAll: ["calendar"] as const,
  crmGuests: ["crm", "guests"] as const,
  auditLogs: ["audit", "logs"] as const,
  nightAudit: (date: string) => ["night-audit", date] as const,
  nightAuditHistory: ["night-audit", "history"] as const,
} as const;

// ---------- Reading data ----------
export const useRooms = () =>
  useQuery({ queryKey: keys.rooms, queryFn: api.getRooms });
export const useBookings = () =>
  useQuery({ queryKey: keys.bookings, queryFn: api.getBookings });
export const useGuests = () =>
  useQuery({ queryKey: keys.guests, queryFn: api.getGuests });
export const usePayments = () =>
  useQuery({ queryKey: keys.payments, queryFn: api.getPayments });
export const useActivities = () =>
  useQuery({ queryKey: keys.activities, queryFn: api.getActivities });
export const useSettings = () =>
  useQuery({
    queryKey: keys.settings,
    queryFn: api.getSettings,
    staleTime: 5 * 60_000,
  });

export const useSiteSettings = (poll = false): PublicSettings => {
  const { data } = useQuery({
    queryKey: keys.publicSettings,
    queryFn: api.getPublicSettings,
    staleTime: 60_000,
    refetchInterval: poll ? 60_000 : false,
    retry: 1,
  });
  return { ...DEFAULT_SITE_SETTINGS, ...(data ?? {}) };
};

export const useAvailableRooms = (q: AvailabilityQuery, enabled = true) =>
  useQuery({
    queryKey: keys.availableRooms(q),
    queryFn: () => api.getAvailableRooms(q),
    enabled,
    placeholderData: keepPreviousData,
  });

export const useAdminUsers = (q: AdminUsersQuery) =>
  useQuery({
    queryKey: [...keys.adminUsers, q],
    queryFn: () => adminApi.getAdminUsers(q),
    placeholderData: keepPreviousData,
  });
export const useAdminUser = (id: string | null) =>
  useQuery({
    queryKey: keys.adminUser(id ?? ""),
    queryFn: () => adminApi.getAdminUser(id!),
    enabled: !!id,
  });
export const useDashboard = () =>
  useQuery({ queryKey: keys.dashboard, queryFn: adminApi.getDashboard });
export const useCalendar = (from: string, to: string) =>
  useQuery({
    queryKey: keys.calendar(from, to),
    queryFn: () => adminApi.getCalendar(from, to),
    enabled: !!from && !!to,
    placeholderData: keepPreviousData,
  });
export const useCrmGuests = (q: {
  search?: string;
  filter?: string;
  page?: number;
  page_size?: number;
}) =>
  useQuery({
    queryKey: [...keys.crmGuests, q],
    queryFn: () => adminApi.getCrmGuests(q),
    placeholderData: keepPreviousData,
  });
export const useCrmGuest = (phone: string | null) =>
  useQuery({
    queryKey: [...keys.crmGuests, "detail", phone],
    queryFn: () => adminApi.getCrmGuest(phone!),
    enabled: !!phone,
  });
export const useAuditLogs = (q: {
  entity_type?: string;
  actor?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
}) =>
  useQuery({
    queryKey: [...keys.auditLogs, q],
    queryFn: () => adminApi.getAuditLogs(q),
    placeholderData: keepPreviousData,
  });
export const useGlobalSearch = (q: string) =>
  useQuery({
    queryKey: ["admin", "search", q],
    queryFn: () => adminApi.getGlobalSearch(q),
    enabled: q.trim().length >= 2,
  });
export const useNightAudit = (date: string, enabled = true) =>
  useQuery({
    queryKey: keys.nightAudit(date),
    queryFn: () => adminApi.getNightAudit(date),
    enabled: enabled && !!date,
    retry: false,
  });
export const useNightAuditHistory = (page: number, pageSize: number) =>
  useQuery({
    queryKey: [...keys.nightAuditHistory, page, pageSize],
    queryFn: () => adminApi.getNightAuditHistory({ page, page_size: pageSize }),
    placeholderData: keepPreviousData,
  });

// ---------- Changing data ----------
function useAction<V, R>(
  fn: (v: V) => Promise<R>,
  refresh: readonly (readonly unknown[])[],
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () =>
      Promise.all(
        refresh.map((queryKey) => qc.invalidateQueries({ queryKey })),
      ),
  });
}

const bookingRefresh = [
  keys.bookings,
  keys.rooms,
  keys.payments,
  keys.activities,
  keys.dashboard,
  keys.calendarAll,
] as const;

const adminRefresh = [
  keys.adminUsers,
  keys.activities,
  keys.auditLogs,
] as const;

export const useSaveRoom = () =>
  useAction(api.saveRoom, [keys.rooms, keys.activities, keys.dashboard, keys.auditLogs]);
export const useDeleteRoom = () =>
  useAction(api.deleteRoom, [keys.rooms, keys.activities, keys.dashboard, keys.auditLogs]);
export const useUpdateRoomStatus = () =>
  useAction(
    ({ id, status }: { id: string; status: api.Room["status"] }) =>
      adminApi.updateRoomStatus(id, status),
    [keys.rooms, keys.activities, keys.auditLogs, keys.dashboard],
  );
export const useCreateBooking = () =>
  useAction(api.createBooking, [
    keys.bookings,
    keys.rooms,
    keys.payments,
    keys.activities,
  ]);
export const useConfirmBooking = () =>
  useAction(api.confirmBooking, bookingRefresh);
export const useCancelBooking = () =>
  useAction(api.cancelBooking, bookingRefresh);
export const useCheckInBooking = () =>
  useAction(api.checkInBooking, bookingRefresh);
export const useCheckOutBooking = () =>
  useAction(
    ({ id, extra, note }: { id: string; extra: number; note: string }) =>
      api.checkOutBooking(id, extra, note),
    bookingRefresh,
  );
export const useWalkInBooking = () =>
  useAction(api.walkInBooking, bookingRefresh);
export const useCreateStaffBooking = () =>
  useAction(api.createStaffBooking, bookingRefresh);
export const useAddPayment = () =>
  useAction(api.addPayment, [
    keys.payments,
    keys.bookings,
    keys.activities,
    keys.dashboard,
    keys.auditLogs,
  ]);
export const useVerifyPayment = (verify: boolean) =>
  useAction(verify ? adminApi.verifyPayment : adminApi.rejectPayment, [
    keys.payments,
    keys.bookings,
    keys.dashboard,
    keys.auditLogs,
  ]);
export const useSaveGuest = () =>
  useAction(api.saveGuest, [keys.guests, keys.activities]);
export const useSaveSettings = () =>
  useAction(api.saveSettings, [keys.settings, keys.publicSettings, keys.auditLogs]);

export const useRunNightAudit = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (date?: string) => adminApi.runNightAudit(date),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["night-audit"] }),
        qc.invalidateQueries({ queryKey: keys.bookings }),
        qc.invalidateQueries({ queryKey: keys.auditLogs }),
        qc.invalidateQueries({ queryKey: keys.activities }),
        qc.invalidateQueries({ queryKey: keys.dashboard }),
        qc.invalidateQueries({ queryKey: keys.rooms }),
      ]),
  });
};

export const useChangeUserRole = () =>
  useAction(
    ({ id, role }: { id: string; role: string }) =>
      adminApi.changeUserRole(id, role),
    adminRefresh,
  );
export const useBanUser = () =>
  useAction(
    ({ id, reason }: { id: string; reason: string }) =>
      adminApi.banUser(id, reason),
    adminRefresh,
  );
export const useUnbanUser = () =>
  useAction((id: string) => adminApi.unbanUser(id), adminRefresh);
export const useForceVerifyEmail = () =>
  useAction((id: string) => adminApi.forceVerifyEmail(id), adminRefresh);
export const useForceVerifyPhone = () =>
  useAction((id: string) => adminApi.forceVerifyPhone(id), adminRefresh);
export const useDeleteUser = () =>
  useAction((id: string) => adminApi.deleteUser(id), adminRefresh);
export const useSaveUserNotes = () =>
  useAction(
    ({ id, notes }: { id: string; notes: string }) =>
      adminApi.updateUserNotes(id, notes),
    adminRefresh,
  );
export const useCreateStaffUser = () =>
  useAction(adminApi.createStaffUser, adminRefresh);
export const useUpdateCrmGuest = () =>
  useAction(
    ({
      phone,
      notes,
      is_blacklisted,
    }: {
      phone: string;
      notes: string;
      is_blacklisted: boolean;
    }) => adminApi.updateCrmGuest(phone, { notes, is_blacklisted }),
    [keys.crmGuests, keys.auditLogs],
  );
