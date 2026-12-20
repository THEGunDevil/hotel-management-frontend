"use client";

import { useAdminLang } from "@/lib/adminI18n";
export type DonutDatum = {
  label: string;
  value: number;
  colorClass: string;
};

function defaultFormat(v: number) {
  return v.toLocaleString("en-US");
}

/** SVG donut chart with a legend. Segments use Tailwind text colors. */
export function DonutChart({
  data,
  formatValue = defaultFormat,
  centerValue,
  centerLabel,
  emptyLabel = "No data to show yet.",
  ariaLabel = "Donut chart",
}: {
  data: DonutDatum[];
  formatValue?: (value: number) => string;
  centerValue?: string;
  centerLabel?: string;
  emptyLabel?: string;
  ariaLabel?: string;
}) {
  const { t } = useAdminLang();
  const segments = data.filter((d) => d.value > 0);
  const total = segments.reduce((sum, d) => sum + d.value, 0);
  if (total <= 0) {
    return (
      <div className="grid h-44 place-items-center rounded-xl bg-sand-50/60 px-4 text-center text-sm text-ink-500">
        {t(emptyLabel)}
      </div>
    );
  }

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const arcs = segments.map((d, i) => {
    const fraction = d.value / total;
    const before = segments
      .slice(0, i)
      .reduce((sum, s) => sum + s.value / total, 0);
    return {
      ...d,
      dash: fraction * circumference,
      dashOffset: -before * circumference,
    };
  });

  return (
    <div className="flex flex-col items-center gap-5">
      <svg
        viewBox="0 0 120 120"
        role="img"
        aria-label={t(ariaLabel)}
        className="size-40 shrink-0"
      >
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="15"
          className="text-forest-950/10 dark:text-white/10"
        />
        {arcs.map((d) => (
          <circle
            key={t(d.label)}
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="15"
            strokeDasharray={`${d.dash} ${circumference}`}
            strokeDashoffset={d.dashOffset}
            transform="rotate(-90 60 60)"
            className={d.colorClass}
          >
            <title>{`${t(d.label)}: ${t(formatValue(d.value))}`}</title>
          </circle>
        ))}
        <text
          x="60"
          y={centerLabel ? "58" : "64"}
          textAnchor="middle"
          fontSize={centerValue && centerValue.length > 6 ? "13" : "19"}
          fontWeight="700"
          style={{ fill: "var(--foreground)" }}
        >
          {centerValue ?? formatValue(total)}
        </text>
        {centerLabel && (
          <text
            x="60"
            y="76"
            textAnchor="middle"
            fontSize="9.5"
            style={{ fill: "var(--muted-foreground)" }}
          >
            {t(centerLabel ?? "")}
          </text>
        )}
      </svg>

      <ul className="w-full space-y-2">
        {data.map((d) => {
          const share = total > 0 ? Math.round((d.value / total) * 100) : 0;
          return (
            <li key={t(d.label)} className="flex items-center gap-2.5 text-xs">
              <span
                aria-hidden="true"
                className={`size-2.5 shrink-0 rounded-full ${d.colorClass}`}
                style={{ backgroundColor: "currentColor" }}
              />
              <span className="min-w-0 flex-1 truncate font-semibold text-ink-500">
                {t(d.label)}
              </span>
              <span className="font-bold whitespace-nowrap text-forest-950">
                {t(formatValue(d.value))}
              </span>
              {d.value > 0 && (
                <span className="w-9 text-right text-[0.68rem] font-semibold text-ink-500">
                  {share}%
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
