"use client";

import { cn } from "cn";
import { useAdminLang } from "@/lib/adminI18n";

type Tone = {
  bg: string;
  text: string;
  dot: string;
};

const TONES: Record<string, Tone> = {
  Pending: { bg: "bg-amber-50", text: "text-amber-800", dot: "bg-amber-500" },
  Confirmed: { bg: "bg-forest-50", text: "text-forest-800", dot: "bg-forest-500" },
  "Checked-in": { bg: "bg-sky-50", text: "text-sky-800", dot: "bg-sky-500" },
  Completed: { bg: "bg-sand-100", text: "text-ink-700", dot: "bg-ink-500" },
  "Checked-out": { bg: "bg-sand-100", text: "text-ink-700", dot: "bg-ink-500" },
  Cancelled: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  "No-show": { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  Available: { bg: "bg-forest-50", text: "text-forest-800", dot: "bg-forest-500" },
  Active: { bg: "bg-forest-50", text: "text-forest-800", dot: "bg-forest-500" },
  Banned: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  Occupied: { bg: "bg-amber-50", text: "text-amber-800", dot: "bg-amber-500" },
  Cleaning: { bg: "bg-sky-50", text: "text-sky-800", dot: "bg-sky-500" },
  Maintenance: { bg: "bg-sand-100", text: "text-ink-700", dot: "bg-ink-500" },
  "Out of service": { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  Paid: { bg: "bg-forest-50", text: "text-forest-800", dot: "bg-forest-500" },
  Verified: { bg: "bg-forest-50", text: "text-forest-800", dot: "bg-forest-500" },
  Rejected: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  "Partially Paid": { bg: "bg-amber-50", text: "text-amber-800", dot: "bg-amber-500" },
  Unpaid: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
};

const FALLBACK: Tone = {
  bg: "bg-sand-100",
  text: "text-ink-700",
  dot: "bg-ink-500",
};

/** One consistent status pill for bookings, rooms and payments. */
export function StatusBadge({
  status,
  className,
  hideDot = false,
}: {
  status: string;
  className?: string;
  hideDot?: boolean;
}) {
  const { t } = useAdminLang();
  const tone = TONES[status] ?? FALLBACK;
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.72rem] font-semibold whitespace-nowrap",
        tone.bg,
        tone.text,
        className,
      )}
    >
      {!hideDot && (
        <span aria-hidden="true" className={cn("size-1.5 rounded-full", tone.dot)} />
      )}
      {t(status)}
    </span>
  );
}
