"use client";

import { useAdminLang } from "@/lib/adminI18n";
import type { ChartDatum } from "./BarChart";

function defaultFormat(v: number) {
  return v.toLocaleString("en-US");
}

/** Responsive SVG area/line chart for trends over time. */
export function LineChart({
  data,
  formatValue = defaultFormat,
  colorClass = "text-forest-600",
  emptyLabel = "No data to show yet.",
  ariaLabel = "Line chart",
}: {
  data: ChartDatum[];
  formatValue?: (value: number) => string;
  colorClass?: string;
  emptyLabel?: string;
  ariaLabel?: string;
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
  const padL = 40;
  const padR = 40;
  const padT = 28;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const max = Math.max(1, ...data.map((d) => d.value));
  const stepX = data.length > 1 ? plotW / (data.length - 1) : 0;
  const baseY = padT + plotH;
  const points = data.map((d, i) => {
    const value = Math.max(0, d.value);
    const x = data.length > 1 ? padL + stepX * i : padL + plotW / 2;
    const y = baseY - (value / max) * plotH;
    return { ...d, value, x, y };
  });
  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseY} L ${points[0].x.toFixed(1)} ${baseY} Z`;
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

      <path d={areaPath} fill="currentColor" opacity="0.12" className={colorClass} />
      <path
        d={linePath}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={colorClass}
      />

      {points.map((p, i) => {
        const showLabel = i % labelEvery === 0 || i === points.length - 1;
        return (
          <g key={`${p.label}-${i}`}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4"
              fill="currentColor"
              stroke="var(--card)"
              strokeWidth="2"
              className={colorClass}
            />
            <circle cx={p.x} cy={p.y} r="12" fill="transparent">
              <title>{`${p.label}: ${formatValue(p.value)}`}</title>
            </circle>
            {showLabel && (
              <text
                x={p.x}
                y={H - 12}
                textAnchor="middle"
                className="chart-label"
                style={{ fill: "var(--muted-foreground)" }}
              >
                {t(p.hint ?? p.label)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
