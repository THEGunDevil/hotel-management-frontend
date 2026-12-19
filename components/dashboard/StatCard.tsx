import type { LucideIcon } from "lucide-react";

// One number with an icon and a label. Used once for each stat.
export function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
}) {
  return (
    <div className="admin-surface flex items-center gap-4 p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <div className="truncate font-display text-2xl font-semibold text-forest-950">
          {value}
        </div>
        <div className="truncate text-xs font-semibold text-ink-500">
          {label}
        </div>
      </div>
    </div>
  );
}
