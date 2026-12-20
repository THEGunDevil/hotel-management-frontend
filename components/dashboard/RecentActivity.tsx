"use client";

import { Activity } from "lucide-react";
import { useAdminLang } from "@/lib/adminI18n";

// A short list of what just happened in the hotel.
export function RecentActivity({
  activities,
  loading,
}: {
  activities: string[];
  loading?: boolean;
}) {
  const { t } = useAdminLang();
  return (
    <section className="admin-surface overflow-hidden">
      <div className="flex items-center gap-2 border-b border-forest-950/8 px-5 py-4">
        <span className="grid size-8 place-items-center rounded-lg bg-forest-50 text-forest-700">
          <Activity className="size-4" />
        </span>
        <h2 className="text-sm font-bold text-forest-950">{t("Recent activity")}</h2>
      </div>
      <div className="px-5 py-4">
        {loading ? (
          <div className="space-y-2.5" role="status" aria-live="polite">
            <span className="sr-only">{t("Loading…")}</span>
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-4 animate-pulse rounded bg-forest-950/6"
              />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <p className="py-3 text-center text-sm text-ink-500">
            {t("Nothing has happened yet today.")}
          </p>
        ) : (
          <ul className="space-y-3">
            {activities.slice(0, 8).map((a, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-clay-500" />
                <span className="leading-6 text-ink-700">{a}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
