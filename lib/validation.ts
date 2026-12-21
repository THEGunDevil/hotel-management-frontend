import { today } from "./api";

const bytes = (value: string) => new TextEncoder().encode(value).length;
export const byteLength = bytes;

export const validName = (value: string) => {
  const name = value.trim();
  return name.length >= 2 && bytes(name) <= 100 && !/[\u0000-\u001f\u007f]/.test(name);
};

export const validPhone = (value: string) => {
  const phone = value.trim();
  if (!/^\+?[\d\s-]+$/.test(phone)) return false;
  const digits = phone.replace(/\D/g, "").replace(/^88/, "");
  return /^01\d{9}$/.test(digits);
};

export const validEmail = (value: string) => {
  const email = value.trim();
  return bytes(email) <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email);
};

export const validIdentifier = (value: string) =>
  value.includes("@") ? validEmail(value) : validPhone(value);

export const validAmount = (value: number, allowZero = false) =>
  Number.isSafeInteger(value) && value <= 2147483647 && (allowZero ? value >= 0 : value > 0);

const dateNumber = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value ? +date : NaN;
};

// Match MAX_STAY_NIGHTS on the server when overriding its default.
export const validStay = (checkIn: string, checkOut: string) => {
  const start = dateNumber(checkIn);
  const end = dateNumber(checkOut);
  const nights = (end - start) / 86400000;
  const configured = Number(process.env.NEXT_PUBLIC_MAX_STAY_NIGHTS);
  const max = Number.isSafeInteger(configured) && configured > 0 ? configured : 30;
  return start >= dateNumber(today()) && nights >= 1 && nights <= max;
};
