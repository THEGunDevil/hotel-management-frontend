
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
export type RoomStatus = "Available" | "Occupied" | "Maintenance";
export type BookingStatus =
  "Pending" | "Confirmed" | "Checked-in" | "Checked-out" | "Cancelled";
// How the guest settles the bill. "Advance deposit" means part is paid when
// booking, and the rest is collected at the hotel.
// export type PaymentPlan = "Pay at hotel" | "Advance deposit";
export type PaymentPlan = "Pay at hotel" | "Advance deposit";
export type PaymentKind = "Deposit" | "Payment";
export interface Room {
  id: string;
  number: string;
  type: string;
  price: number;
  capacity: number;
  status: RoomStatus;
  description: string;
  image: string;
}
export interface Booking {
  id: string;
  booking_reference: string;
  guest_id?: string;
  guest: string;
  phone: string;
  room_id: string;
  check_in: string;
  check_out: string;
  total: number;
  extra?: number;
  extra_note?: string;
  status: BookingStatus;
  payment_plan: PaymentPlan;
  deposit_method?: "Cash" | "Card" | "Mobile Banking";
  created_at?: string;
}
