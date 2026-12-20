import type { Booking, PayMethod, Room } from "@/models/user";
import { BASE, ApiError, request } from "./http";

// ---------- Admin users ----------
export type AdminUserRow = {
  id: string;
  user_name: string;
  email: string;
  phone: string;
  avatar_url?: string | null;
  role: "guest" | "staff" | "admin";
  email_verified: boolean;
  phone_verified: boolean;
  is_banned: boolean;
  ban_reason?: string | null;
  banned_at?: string | null;
  created_at: string;
  booking_count: number;
  last_booking_at?: string | null;
};

export type AdminUsersQuery = {
  search?: string;
  role?: string;
  email_verified?: string;
  phone_verified?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  sort?: string;
  page?: number;
  page_size?: number;
};

export type AdminUsersResponse = {
  users: AdminUserRow[];
  total: number;
  page: number;
  page_size: number;
  counts: { total: number; banned: number; staff: number; admins: number };
};

export type AdminUserBooking = {
  id: string;
  booking_reference: string;
  user_name: string;
  phone: string;
  room_id: string;
  room_number: string;
  check_in: string;
  check_out: string;
  total: number;
  extra: number;
  status: string;
  source: string;
  created_at: string;
};

export type AdminUserDetail = {
  user: AdminUserRow & { notes: string; total_spent: number };
  bookings: AdminUserBooking[];
};

export const getAdminUsers = (q: AdminUsersQuery) =>
  request<AdminUsersResponse>("/admin/users", { params: q as Record<string, string | number | undefined> });

export const getAdminUser = (id: string) =>
  request<AdminUserDetail>(`/admin/users/${id}`);

export const changeUserRole = (id: string, role: string) =>
  request<{ message: string; role: string }>(`/admin/users/${id}/role`, {
    method: "PATCH",
    body: { role },
  });

export const banUser = (id: string, reason: string) =>
  request<{ message: string }>(`/admin/users/${id}/ban`, {
    method: "POST",
    body: { reason },
  });

export const unbanUser = (id: string) =>
  request<{ message: string }>(`/admin/users/${id}/unban`, { method: "POST" });

export const forceVerifyEmail = (id: string) =>
  request<{ message: string }>(`/admin/users/${id}/verify-email`, { method: "POST" });

export const forceVerifyPhone = (id: string) =>
  request<{ message: string }>(`/admin/users/${id}/verify-phone`, { method: "POST" });

export const updateUserNotes = (id: string, notes: string) =>
  request<{ notes: string }>(`/admin/users/${id}/notes`, {
    method: "PUT",
    body: { notes },
  });

export const deleteUser = (id: string) =>
  request<{ message: string }>(`/admin/users/${id}`, { method: "DELETE" });

export const lookupUsers = (q: string) =>
  request<{ users: { id: string; user_name: string; email: string; phone: string; role: string }[] }>(
    "/admin/users/lookup",
    { params: { q } },
  );

export const createStaffUser = (v: {
  user_name: string;
  email: string;
  phone: string;
  password: string;
  role: "staff" | "admin";
}) => request<AdminUserRow>("/admin/staff", { method: "POST", body: v });

// ---------- Rooms: images and status ----------
export type RoomInput = {
  id?: string;
  number: string;
  type: string;
  capacity: number;
  price: number;
  status: Room["status"];
  description: string;
};

export const uploadRoomImage = (
  roomId: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<Room> =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE}/rooms/${roomId}/image`);
    xhr.withCredentials = true;
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onerror = () =>
      reject(new ApiError("Could not reach the server. Check your internet and try again.", 0));
    xhr.onload = () => {
      const data = (xhr.response || {}) as Room & { error?: string };
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new ApiError(data.error || "Could not upload the image.", xhr.status));
    };
    const form = new FormData();
    form.append("image", file);
    xhr.send(form);
  });

export const removeRoomImage = (roomId: string) =>
  request<Room>(`/rooms/${roomId}/image`, { method: "DELETE" });

export const updateRoomStatus = (roomId: string, status: Room["status"]) =>
  request<Room>(`/rooms/${roomId}/status`, { method: "PATCH", body: { status } });

// ---------- Staff manual booking ----------
export type StaffBookingInput = {
  user_name: string;
  phone: string;
  email?: string;
  user_id?: string;
  room_id: string;
  check_in: string;
  check_out: string;
  guests: number;
  source: "walk-in" | "phone" | "whatsapp";
  status: "Pending" | "Confirmed";
  note?: string;
  check_in_now?: boolean;
  advance_amount?: number;
  advance_method?: PayMethod;
  advance_trx_id?: string;
};

// ---------- Dashboard / calendar / CRM / audit / payments / search ----------
export type DashboardStats = {
  arrivals_today: number;
  departures_today: number;
  pending_requests: number;
  pending_payments: number;
  total_rooms: number;
  occupied_rooms: number;
  occupancy_percent: number;
  revenue_today: number;
  revenue_week: number;
  revenue_month: number;
  revenue_chart: { day: string; amount: number }[];
};

export type CalendarBooking = {
  id: string;
  booking_reference: string;
  user_name: string;
  phone: string;
  room_id: string;
  room_number: string;
  check_in: string;
  check_out: string;
  status: string;
  total: number;
  extra: number;
  source: string;
  notes: string;
};

export type CalendarData = {
  from: string;
  to: string;
  rooms: Room[];
  bookings: CalendarBooking[];
};

export type CrmGuest = {
  phone: string;
  name: string;
  email: string;
  booking_count: number;
  completed_stays: number;
  last_booking_at?: string | null;
  has_account: boolean;
  user_id?: string | null;
  total_booked: number;
  total_spent: number;
  notes: string;
  is_blacklisted: boolean;
};

export type CrmGuestDetail = {
  phone: string;
  notes: string;
  is_blacklisted: boolean;
  bookings: AdminUserBooking[];
};

export type AuditLogRow = {
  id: number;
  actor_id?: string;
  actor_name: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  details: Record<string, unknown>;
  created_at: string;
};

export type GlobalSearchResults = {
  bookings: {
    ID?: string;
    id: string;
    booking_reference: string;
    user_name: string;
    phone: string;
    status: string;
    check_in: string;
    check_out: string;
    room_number: string;
  }[];
  users: { id: string; user_name: string; email: string; phone: string; role: string }[];
  rooms: { id: string; number: string; type: string; status: string }[];
};

export const getDashboard = () => request<DashboardStats>("/admin/dashboard");
export const getCalendar = (from: string, to: string) =>
  request<CalendarData>("/admin/calendar", { params: { from, to } });
export const getCrmGuests = (q: {
  search?: string;
  filter?: string;
  page?: number;
  page_size?: number;
}) =>
  request<{ guests: CrmGuest[]; total: number; page: number; page_size: number }>(
    "/admin/guests-crm",
    { params: q },
  );
export const getCrmGuest = (phone: string) =>
  request<CrmGuestDetail>(`/admin/guests-crm/${encodeURIComponent(phone)}`);
export const updateCrmGuest = (phone: string, v: { notes: string; is_blacklisted: boolean }) =>
  request<{ phone: string; notes: string; is_blacklisted: boolean }>(
    `/admin/guests-crm/${encodeURIComponent(phone)}`,
    { method: "PUT", body: v },
  );
export const getAuditLogs = (q: {
  entity_type?: string;
  actor?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
}) =>
  request<{ logs: AuditLogRow[]; total: number; page: number; page_size: number }>(
    "/admin/audit-logs",
    { params: q as Record<string, string | number | undefined> },
  );
export const getGlobalSearch = (q: string) =>
  request<GlobalSearchResults>("/admin/search", { params: { q } });
export const verifyPayment = (id: string) =>
  request<unknown>(`/payments/${id}/verify`, { method: "POST" });
export const rejectPayment = (id: string) =>
  request<unknown>(`/payments/${id}/reject`, { method: "POST" });

// ---------- Night audit ----------
export type NightAuditNoShow = {
  id: string;
  booking_reference: string;
  user_name: string;
  phone: string;
};

export type NightAuditSummary = {
  arrivals_scheduled: number;
  arrivals_actual: number;
  departures_scheduled: number;
  departures_actual: number;
  no_shows: number;
  total_rooms: number;
  occupied_rooms: number;
  occupancy_percent: number;
  revenue: number;
  pending_payments: number;
  inhouse_balance: number;
  no_show_bookings: NightAuditNoShow[];
};

export type NightAudit = {
  id: number;
  business_date: string;
  run_by?: string;
  run_by_name?: string;
  run_at: string;
  no_show_count: number;
  summary: NightAuditSummary;
};

export const runNightAudit = (date?: string) =>
  request<NightAudit>("/admin/night-audit", {
    method: "POST",
    body: date ? { date } : {},
  });
export const getNightAudit = (date: string) =>
  request<NightAudit>("/admin/night-audit", { params: { date } });
export const getNightAuditHistory = (q: { page?: number; page_size?: number }) =>
  request<{ audits: NightAudit[]; total: number; page: number; page_size: number }>(
    "/admin/night-audit/history",
    { params: q },
  );

// Re-exported so booking mapping stays in one place.
export type { Booking };
