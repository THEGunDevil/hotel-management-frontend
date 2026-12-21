import type { PublicSettings } from "./api";

// Same values as the database defaults, used before the request finishes or
// when the settings request fails.
export const DEFAULT_SITE_SETTINGS: PublicSettings = {
  show_language_toggle: true,
  hotel_name: process.env.NEXT_PUBLIC_HOTEL_NAME ?? "Hotel",
  phone: "01711-000111",
  whatsapp: "8801711000111",
  email: "stay@hotel.local",
  address: "Station Road, Brahmanbaria, Sirajganj, Bangladesh",
  map_url:
    "https://www.google.com/maps/search/?api=1&query=Station+Road+Brahmanbaria+Sirajganj",
  check_in_time: "12:00",
  check_out_time: "11:00",
  policies: [
    "NID or passport accepted at check-in",
    "Free cancellation before arrival",
  ],
  footer_text:
    "A small, family-run hotel near the river. Clean rooms, home-style breakfast, and a front desk that is always awake. Book direct for the best rate.",
  hero_title: "A quiet stay by the river.",
  hero_subtitle:
    "Clean, comfortable rooms and home-style breakfast in the heart of Brahmanbaria. Book direct with no hidden fees — pay a small advance or simply pay at the hotel.",
  tagline: "Brahmanbaria · Riverside",
  location_label: "Station Road, Brahmanbaria",
  facebook_url: "",
  instagram_url: "",
  currency: "BDT",
  deposit_percent: 30,
  deposit_enabled: true,
  phone_verification_enabled: false,
};

/** "12:00" -> "12:00 pm", "11:00" -> "11:00 am". Falls back to the input. */
export function formatTime12(value: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value || "");
  if (!match) return value || "";
  const hour = Number(match[1]);
  const suffix = hour >= 12 ? "pm" : "am";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${match[2]} ${suffix}`;
}

export const phoneDigits = (phone: string) => phone.replace(/[^\d+]/g, "");

export const telHref = (phone: string) => `tel:${phoneDigits(phone)}`;

export const whatsappHref = (number: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}`;

export const splitPolicies = (policies: string) =>
  policies
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
