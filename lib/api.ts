import type {
  Booking,
  BookingSource,
  BookingStatus,
  PayMethod,
  PaymentKind,
  PaymentPlan,
  Room,
} from "@/models/user";
import { BASE, request } from "./http";

export type {
  Booking,
  BookingSource,
  BookingStatus,
  PayMethod,
  PaymentKind,
  PaymentPlan,
  Room,
};

// ---------- Types ----------
export type PayStatus = "Paid" | "Partially Paid" | "Unpaid";
export type PaymentState = "Pending" | "Verified" | "Rejected";
export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  method: PayMethod;
  date: string;
  paid_date?: string;
  kind: PaymentKind;
  trx_id?: string;
  status?: PaymentState;
  recorded_by?: string | null;
  recorded_by_name?: string | null;
  booking_reference?: string;
  user_name?: string;
  phone?: string;
  room_number?: string;
}
export interface Guest {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}
export interface PublicSettings {
  show_language_toggle: boolean;
  hotel_name: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  map_url: string;
  check_in_time: string;
  check_out_time: string;
  policies: string[];
  footer_text: string;
  hero_title: string;
  hero_subtitle: string;
  tagline: string;
  location_label: string;
  facebook_url: string;
  instagram_url: string;
  currency: "BDT";
  deposit_percent: number;
  deposit_enabled: boolean;
  phone_verification_enabled: boolean;
}
// Admin settings keep policies as editable text (one rule per line).
export interface Settings
  extends Omit<PublicSettings, "policies"> {
  policies: string;
  admin_name: string;
  admin_email: string;
  sms_sender_id: string;
  sms_sender_fallback?: boolean;
  sms_last_error?: string;
  sms_last_error_at?: string;
}
export type NewWalkInBooking = {
  user_name: string;
  phone: string;
  room_id: string;
  check_in: string;
  check_out: string;
  payment_plan: PaymentPlan;
  deposit_method?: PayMethod;
};
export type RoomStatus = Room["status"]; // so old imports of RoomStatus from this file keep working
export type RoomInput = Omit<Room, "id" | "image" | "image_public_id"> & { id?: string };
export type AvailabilityQuery = {
  check_in: string;
  check_out: string;
  guests: number;
};
// What the website sends. No total, no status, no deposit amount: the backend works those out.
export type NewBooking = {
  user_name: string;
  phone: string;
  room_id: string;
  check_in: string;
  check_out: string;
  guests?: number;
  payment_plan: PaymentPlan;
  deposit_method?: PayMethod;
  website?: string;
  turnstile_token?: string;
};

export type CreateBookingResult = Booking & {
  verification_required: boolean;
};

type RawBooking = Booking & { user_name?: string };

// The backend sends "user_name"; the UI uses "guest".
const mapStatus = (status: string): BookingStatus =>
  status === "Checked-out" ? "Completed" : (status as BookingStatus);
const mapBooking = (b: RawBooking): Booking => ({
  ...b,
  status: mapStatus(b.status),
  guest: b.guest || b.user_name || "",
});

// ---------- Calls to the backend ----------
export const getRooms = () => request<Room[]>("/rooms");
export const getAvailableRooms = (q: AvailabilityQuery) =>
  request<Room[]>("/rooms/available", { params: q });
export const saveRoom = (r: RoomInput) =>
  r.id
    ? request<Room>(`/rooms/${r.id}`, { method: "PUT", body: r })
    : request<Room>("/rooms", { method: "POST", body: r });
export const createStaffBooking = async (b: import("./adminApi").StaffBookingInput) =>
  mapBooking(
    await request<RawBooking>("/bookings/manual", { method: "POST", body: b }),
  );
export const deleteRoom = (id: string) =>
  request<void>(`/rooms/${id}`, { method: "DELETE" });

export const getBookings = async () =>
  (await request<RawBooking[]>("/bookings")).map(mapBooking);
export const createBooking = async (
  b: NewBooking,
): Promise<CreateBookingResult> => {
  const raw = await request<RawBooking & { verification_required?: boolean }>(
    "/bookings",
    { method: "POST", body: b },
  );
  return {
    ...mapBooking(raw),
    verification_required: Boolean(raw.verification_required),
  };
};
export const verifyBookingOtp = async (id: string, code: string) => {
  const raw = await request<RawBooking & { verification_required?: boolean }>(
    `/bookings/${id}/verify-otp`,
    { method: "POST", body: { code } },
  );
  return mapBooking(raw);
};
export const resendBookingOtp = (id: string) =>
  request<{ message?: string }>(`/bookings/${id}/resend-otp`, {
    method: "POST",
  });
// Booking lifecycle calls shared by every admin page and the guest portal.
export const confirmBooking = async (id: string) =>
  mapBooking(
    await request<RawBooking>(`/bookings/${id}/confirm`, { method: "POST" }),
  );
export const cancelBooking = async (id: string) =>
  mapBooking(
    await request<RawBooking>(`/bookings/${id}/cancel`, { method: "POST" }),
  );
export const checkInBooking = async (id: string) =>
  mapBooking(
    await request<RawBooking>(`/bookings/${id}/check-in`, { method: "POST" }),
  );
export const checkOutBooking = async (
  id: string,
  extra: number,
  extraNote: string,
) =>
  mapBooking(
    await request<RawBooking>(`/bookings/${id}/check-out`, {
      method: "POST",
      body: { extra, extra_note: extraNote },
    }),
  );
export const walkInBooking = async (b: NewWalkInBooking) =>
  mapBooking(
    await request<RawBooking>("/bookings/walk-in", { method: "POST", body: b }),
  );

type RawPayment = Omit<Payment, "kind" | "date"> & {
  kind: string;
  date?: string;
  paid_date?: string;
};

export const getPayments = async (): Promise<Payment[]> => {
  const raw = await request<RawPayment[]>("/payments");
  return raw.map((p) => {
    const mappedKind: PaymentKind =
      p.kind === "Deposit" || p.kind === "Advance deposit"
        ? "Deposit"
        : p.kind === "Extra"
          ? "Extra"
          : p.kind === "Balance"
            ? "Balance"
            : "Payment";
    return {
      ...p,
      date: p.date || p.paid_date || "",
      kind: mappedKind,
      status: p.status || "Verified",
    };
  });
};
export const addPayment = (p: {
  bookingId: string;
  amount: number;
  method: PayMethod;
  kind?: PaymentKind;
  trx_id?: string;
  status?: PaymentState;
}) =>
  request<Payment>(`/bookings/${p.bookingId}/payments`, {
    method: "POST",
    body: {
      amount: p.amount,
      method: p.method,
      kind: p.kind,
      trx_id: p.trx_id,
      status: p.status,
    },
  });

export const getGuests = () => request<Guest[]>("/guests");
export const saveGuest = (g: Omit<Guest, "id"> & { id?: string }) =>
  g.id
    ? request<Guest>(`/guests/${g.id}`, { method: "PUT", body: g })
    : request<Guest>("/guests", { method: "POST", body: g });

export const getPublicSettings = () =>
  request<PublicSettings>("/settings/public");
export const getSettings = () => request<Settings>("/admin/settings");
export const saveSettings = (s: Settings) =>
  request<Settings>("/admin/settings", { method: "PUT", body: s });
export const getActivities = () => request<string[]>("/activities");

// ---------- Display helpers (no backend needed) ----------
export const bdt = (n: number) => "৳" + n.toLocaleString("en-BD");
export const nights = (a: string, b: string) =>
  Math.max(0, Math.round((+new Date(b) - +new Date(a)) / 864e5));
export const nightsText = (n: number) => `${n} night${n === 1 ? "" : "s"}`;

// Hotel dates use the configured hotel timezone regardless of the device timezone.
const iso = (days: number) => {
  if (typeof window === "undefined") return "2026-01-01";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: process.env.NEXT_PUBLIC_HOTEL_TIMEZONE || "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  const date = new Date(part("year") + "-" + part("month") + "-" + part("day") + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
export const today = () => iso(0);
export const tomorrow = () => iso(1);

// A preview only. The backend works out the real deposit.
export const calculateDepositAmount = (total: number, percent: number) =>
  total <= 0
    ? 0
    : Math.min(total - 1, Math.max(0, Math.round((total * percent) / 100)));
    
// Money maths on data the backend already sent (these take the payments list now)
// Only verified payments count toward a balance. Pending and rejected ones do not.
export const isCountedPayment = (p: Payment) =>
  p.status !== "Pending" && p.status !== "Rejected";
export const dueOf = (b: Booking) => b.total + (b.extra ?? 0);
export const paidOf = (payments: Payment[], bookingId: string) =>
  payments
    .filter((p) => p.booking_id === bookingId && isCountedPayment(p))
    .reduce((s, p) => s + p.amount, 0);
export const depositOf = (payments: Payment[], bookingId: string) =>
  payments
    .filter(
      (p) =>
        p.booking_id === bookingId &&
        p.kind === "Deposit" &&
        isCountedPayment(p),
    )
    .reduce((s, p) => s + p.amount, 0);
export const balanceOf = (b: Booking, payments: Payment[]) =>
  dueOf(b) - paidOf(payments, b.id);
export const payStatus = (due: number, paid: number): PayStatus =>
  paid <= 0 ? "Unpaid" : paid >= due ? "Paid" : "Partially Paid";

export async function lookupGuestBooking(input: {
  phone: string;
  booking_reference: string;
}): Promise<Booking> {
  const res = await fetch(`${BASE}/bookings/lookup`, {
    method: "POST",
    credentials: "omit",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Reservation not found. Check your details.");
  }

  if (!data.booking) {
    throw new Error("The server did not return a booking.");
  }

  return mapBooking(data.booking as RawBooking);
}
