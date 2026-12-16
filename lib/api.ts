import type {
  Booking,
  BookingStatus,
  PaymentKind,
  PaymentPlan,
  Room,
} from "@/models/user";
import { BASE, request } from "./http";

export type { Booking, BookingStatus, PaymentKind, PaymentPlan, Room };

// ---------- Types ----------
export type PayMethod = "Cash" | "Card" | "Mobile Banking";
export type PayStatus = "Paid" | "Partially Paid" | "Unpaid";
export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  method: PayMethod;
  date: string;
  kind: PaymentKind;
}
export interface Guest {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}
export interface Settings {
  hotel_name: string;
  phone: string;
  email: string;
  address: string;
  currency: "BDT";
  admin_name: string;
  admin_email: string;
  deposit_percent: number;
}
export type RoomStatus = Room["status"]; // so old imports of RoomStatus from this file keep working
export type RoomInput = Omit<Room, "id"> & { id?: string };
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
  payment_plan: PaymentPlan;
  deposit_method?: PayMethod;
};

// ---------- Calls to the backend ----------
export const getRooms = () => request<Room[]>("/rooms");
export const getAvailableRooms = (q: AvailabilityQuery) =>
  request<Room[]>("/rooms/available", { params: q });
export const saveRoom = (r: RoomInput) =>
  r.id
    ? request<Room>(`/rooms/${r.id}`, { method: "PUT", body: r })
    : request<Room>("/rooms", { method: "POST", body: r });
export const deleteRoom = (id: string) =>
  request<void>(`/rooms/${id}`, { method: "DELETE" });

export const getBookings = () => request<Booking[]>("/bookings");
export const createBooking = (b: NewBooking) =>
  request<Booking>("/bookings", { method: "POST", body: b });
export const setBookingStatus = (id: string, status: BookingStatus) =>
  request<Booking>(`/bookings/${id}/status`, {
    method: "PATCH",
    body: { status },
  });
export const check_out = (id: string, extra: number, extraNote: string) =>
  request<Booking>(`/bookings/${id}/check-out`, {
    method: "POST",
    body: { extra, extraNote },
  });

export const getPayments = () => request<Payment[]>("/payments");
export const addPayment = (p: {
  bookingId: string;
  amount: number;
  method: PayMethod;
}) =>
  request<Payment>(`/bookings/${p.bookingId}/payments`, {
    method: "POST",
    body: { amount: p.amount, method: p.method },
  });

export const getGuests = () => request<Guest[]>("/guests");
export const saveGuest = (g: Omit<Guest, "id"> & { id?: string }) =>
  g.id
    ? request<Guest>(`/guests/${g.id}`, { method: "PUT", body: g })
    : request<Guest>("/guests", { method: "POST", body: g });

export const getSettings = () => request<Settings>("/settings");
export const saveSettings = (s: Settings) =>
  request<Settings>("/settings", { method: "PUT", body: s });
export const getActivities = () => request<string[]>("/activities");

// ---------- Display helpers (no backend needed) ----------
export const bdt = (n: number) => "৳" + n.toLocaleString("en-BD");
export const nights = (a: string, b: string) =>
  Math.max(0, Math.round((+new Date(b) - +new Date(a)) / 864e5));
export const nightsText = (n: number) => `${n} night${n === 1 ? "" : "s"}`;

const pad = (n: number) => String(n).padStart(2, "0");
// Local date as YYYY-MM-DD. On the server (during the build) it is a fixed date.
const iso = (days: number) => {
  if (typeof window === "undefined") return "2026-01-01";
  const t = new Date();
  t.setDate(t.getDate() + days);
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
};
export const today = () => iso(0);
export const tomorrow = () => iso(1);

// A preview only. The backend works out the real deposit.
export const calculateDepositAmount = (total: number, percent: number) =>
  total <= 0
    ? 0
    : Math.min(total - 1, Math.max(0, Math.round((total * percent) / 100)));
    
// Money maths on data the backend already sent (these take the payments list now)
export const dueOf = (b: Booking) => b.total + (b.extra ?? 0);
export const paidOf = (payments: Payment[], bookingId: string) =>
  payments
    .filter((p) => p.booking_id === bookingId)
    .reduce((s, p) => s + p.amount, 0);
export const depositOf = (payments: Payment[], bookingId: string) =>
  payments
    .filter((p) => p.booking_id === bookingId && p.kind === "Deposit")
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

  return data.booking as Booking;
}
