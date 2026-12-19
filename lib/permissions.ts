import type { UserProfile } from "./authApi";

export const isAdmin = (u?: Pick<UserProfile, "role"> | null) =>
  u?.role === "admin";
export const isStaff = (u?: Pick<UserProfile, "role"> | null) =>
  u?.role === "admin" || u?.role === "staff";

/** Static permission matrix shown on the Staff page. */
export const PERMISSION_MATRIX: { area: string; staff: boolean; admin: boolean }[] = [
  { area: "View and create bookings", staff: true, admin: true },
  { area: "Check guests in and out", staff: true, admin: true },
  { area: "Update room status (housekeeping)", staff: true, admin: true },
  { area: "Record payments", staff: true, admin: true },
  { area: "View guests and users (read-only)", staff: true, admin: true },
  { area: "Verify or reject payments", staff: false, admin: true },
  { area: "Add, edit or delete rooms and prices", staff: false, admin: true },
  { area: "Change room images", staff: false, admin: true },
  { area: "Change user roles, ban or delete users", staff: false, admin: true },
  { area: "Manage guests (notes, blacklist)", staff: false, admin: true },
  { area: "Create staff accounts", staff: false, admin: true },
  { area: "Settings", staff: false, admin: true },
  { area: "Reports and audit log", staff: false, admin: true },
];
