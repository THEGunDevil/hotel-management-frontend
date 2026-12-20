import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** Shared card wrapper for admin charts. */
export function ChartPanel({
  title,
  description,
  icon: Icon,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`admin-surface overflow-hidden ${className}`}>
      <div className="flex items-start gap-3 border-b border-forest-950/8 px-5 py-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
          <Icon className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-forest-950">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-ink-500">{description}</p>
          )}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
