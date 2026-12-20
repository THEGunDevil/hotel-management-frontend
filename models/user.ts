export type UserRole = "guest" | "staff" | "admin";
export interface User {
  id: string;
  name: string;
  email?: string;
  phone: string;
  role: UserRole;
  is_banned: boolean;
}
export interface Profile {
  id: string;
  userId?: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  avatar_url?: string | null;
  role?: UserRole;
  updated_at?: string;
}
export type RoomStatus =
  | "Available"
  | "Occupied"
  | "Cleaning"
  | "Maintenance"
  | "Out of service";
// One booking lifecycle used by the API, admin pages and the guest portal.
export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Checked-in"
  | "Completed"
  | "Cancelled"
  | "No-show";
export type BookingSource = "website" | "walk-in" | "phone" | "whatsapp";
export type PaymentPlan = "Pay at hotel" | "Advance deposit";
export type PaymentKind = "Deposit" | "Payment" | "Balance" | "Extra";
export type PayMethod =
  | "Cash"
  | "Card"
  | "Mobile Banking"
  | "bKash"
  | "Nagad"
  | "Bank";
export interface Room {
  id: string;
  number: string;
  type: string;
  price: number;
  capacity: number;
  status: RoomStatus;
  description: string;
  image: string;
  image_public_id?: string;
}
export interface Booking {
  id: string;
  booking_reference: string;
  guest_id?: string;
  guest: string;
  phone: string;
  email?: string | null;
  room_id: string;
  check_in: string;
  check_out: string;
  total: number;
  extra?: number;
  extra_note?: string;
  status: BookingStatus;
  payment_plan: PaymentPlan;
  deposit_method?: PayMethod | null;
  phone_verified?: boolean;
  verification_required?: boolean;
  source?: BookingSource;
  notes?: string;
  created_by?: string | null;
  created_by_name?: string | null;
  checked_in_at?: string | null;
  checked_in_by?: string | null;
  checked_in_by_name?: string | null;
  checked_out_at?: string | null;
  checked_out_by?: string | null;
  checked_out_by_name?: string | null;
  created_at?: string;
}
