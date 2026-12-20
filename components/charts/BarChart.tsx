"use client";

import { useAdminLang } from "@/lib/adminI18n";
export type ChartDatum = {
  label: string;
  value: number;
  hint?: string;
};

function defaultFormat(v: number) {
  return v.toLocaleString("en-US");
}

/** Simple responsive SVG column chart with hover tooltips. */
export function BarChart({
  data,
  formatValue = defaultFormat,
  colorClass = "text-forest-600",
  emptyLabel = "No data to show yet.",
  ariaLabel = "Bar chart",
  showValues = true,
}: {
  data: ChartDatum[];
  formatValue?: (value: number) => string;
  colorClass?: string;
  emptyLabel?: string;
  ariaLabel?: string;
  showValues?: boolean;
}) {
  const { t } = useAdminLang();
  const total = data.reduce((sum, d) => sum + Math.max(0, d.value), 0);
  if (data.length === 0 || total === 0) {
    return (
      <div className="grid h-44 place-items-center rounded-xl bg-sand-50/60 px-4 text-center text-sm text-ink-500">
        {t(emptyLabel)}
      </div>
    );
  }

  const W = 720;
  const H = 260;
  const padL = 18;
  const padR = 18;
  const padT = 28;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const max = Math.max(1, ...data.map((d) => d.value));
  const slot = plotW / data.length;
  const barW = Math.min(48, slot * 0.58);
  const labelEvery = Math.ceil(data.length / 8);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={t(ariaLabel)}
      className="mx-auto h-auto w-full max-w-xl"
    >
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const y = padT + plotH - f * plotH;
        return (
          <line
            key={f}
            x1={padL}
            x2={W - padR}
            y1={y}
            y2={y}
            stroke="currentColor"
            strokeWidth="1"
            className="text-forest-950/10 dark:text-white/10"
          />
        );
      })}

      {data.map((d, i) => {
        const value = Math.max(0, d.value);
        const h = value > 0 ? Math.max(3, (value / max) * plotH) : 0;
        const cx = padL + slot * i + slot / 2;
        const x = cx - barW / 2;
        const y = padT + plotH - h;
        const showLabel = i % labelEvery === 0;
        return (
          <g key={`${t(d.label)}-${i}`}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={h}
              rx="5"
              fill="currentColor"
              className={colorClass}
            >
              <title>{`${t(d.label)}: ${formatValue(value)}`}</title>
            </rect>
            {showValues && value > 0 && (
              <text
                x={cx}
                y={Math.max(12, y - 6)}
                textAnchor="middle"
                fontWeight="600"
                className="chart-label"
                style={{ fill: "var(--muted-foreground)" }}
              >
                {formatValue(value)}
              </text>
            )}
            {showLabel && (
              <text
                x={cx}
                y={H - 12}
                textAnchor="middle"
                className="chart-label"
                style={{ fill: "var(--muted-foreground)" }}
              >
                {d.hint ?? d.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
