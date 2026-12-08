
export type user_role = "user" | "staff" | "admin";
export type User = {
  user_name: string;
  email: string;
  role: user_role;
  avatar_url: string | null;
};
export type LogInResponse = {
  message: string;
  user: User;
};
export type Profile = {
  user_name: string;
  email: string;
  role: user_role;
  avatar_url?: string | null;
};

export type RoomStatus = "Available" | "Occupied" | "Maintenance";
export type BookingStatus =
  "Pending" | "Confirmed" | "Checked-in" | "Checked-out" | "Cancelled";
// How the guest settles the bill. "Advance deposit" means part is paid when
// booking, and the rest is collected at the hotel.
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
  guest: string;
  phone: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  total: number;
  status: BookingStatus;
  extra?: number;
  extraNote?: string;
  paymentPlan: PaymentPlan;
  /** Deposit agreed and paid when the booking was made. */
  deposit?: number;
}
