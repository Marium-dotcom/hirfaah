"use client";

import { useState } from "react";

// Brand gold darkened to pass 3:1 mark contrast on white (base --primary is 1.68:1)
export const MARK = "#a8862a";
const GRID = "#EFEDEA";
const INK = "#4E4B48";
const MUTED = "#716E6A";

const CHART = { w: 640, h: 240, top: 16, right: 16, bottom: 28, left: 48 };

export const niceCeil = (value) => {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5, 10]) {
    if (value <= step * power) return step * power;
  }
  return 10 * power;
};

export const localDayKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export function StatTile({ label, value }) {
  return (
    <div className="border border-border bg-white px-4 py-4">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-text">{value}</p>
    </div>
  );
}

export function HBarList({ rows, formatNumber }) {
  const max = Math.max(...rows.map((r) => r.value), 1);

  return (
    <ul className="space-y-2">
      {rows.map((row) => (
        <li key={row.key} className="flex items-center gap-3 text-sm">
          <span className="w-32 shrink-0 truncate text-muted" title={row.label}>
            {row.label}
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className="h-4 shrink-0 rounded-e-[4px] transition-opacity hover:opacity-80"
              style={{
                width: `${(row.value / max) * 100 * 0.85}%`,
                minWidth: row.value > 0 ? "4px" : "0",
                background: MARK,
              }}
            />
            <span className="whitespace-nowrap text-xs text-text">
              {formatNumber(row.value)}
              {row.suffix ? ` ${row.suffix}` : ""}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function RevenueChart({ days, formatNumber, formatDay, title, currency, ordersLabel }) {
  const [hoverIndex, setHoverIndex] = useState(null);

  const { w, h, top, right, bottom, left } = CHART;
  const plotW = w - left - right;
  const plotH = h - top - bottom;

  const maxRevenue = niceCeil(Math.max(...days.map((d) => d.revenue), 1));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * maxRevenue);

  const xAt = (i) => left + (days.length === 1 ? plotW / 2 : (i / (days.length - 1)) * plotW);
  const yAt = (v) => top + plotH - (v / maxRevenue) * plotH;

  const linePath = days
    .map((d, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(d.revenue).toFixed(1)}`)
    .join("");
  const areaPath = `${linePath}L${xAt(days.length - 1).toFixed(1)},${top + plotH}L${left},${top + plotH}Z`;

  const xLabelEvery = Math.ceil(days.length / 5);
  const last = days.length - 1;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * w;
    const ratio = Math.min(Math.max((px - left) / plotW, 0), 1);
    setHoverIndex(Math.round(ratio * (days.length - 1)));
  };

  const hovered = hoverIndex != null ? days[hoverIndex] : null;

  return (
    <div className="relative" dir="ltr">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-auto w-full"
        role="img"
        aria-label={title}
        onPointerMove={handleMove}
        onPointerLeave={() => setHoverIndex(null)}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={left}
              x2={w - right}
              y1={yAt(tick)}
              y2={yAt(tick)}
              stroke={GRID}
              strokeWidth="1"
            />
            <text
              x={left - 8}
              y={yAt(tick) + 3}
              textAnchor="end"
              fontSize="10"
              fill={MUTED}
            >
              {formatNumber(tick)}
            </text>
          </g>
        ))}

        {days.map((d, i) =>
          i % xLabelEvery === 0 ? (
            <text
              key={d.key}
              x={xAt(i)}
              y={h - 8}
              textAnchor="middle"
              fontSize="10"
              fill={MUTED}
            >
              {formatDay(d.date)}
            </text>
          ) : null
        )}

        <path d={areaPath} fill={MARK} opacity="0.1" />
        <path
          d={linePath}
          fill="none"
          stroke={MARK}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {hoverIndex != null && (
          <line
            x1={xAt(hoverIndex)}
            x2={xAt(hoverIndex)}
            y1={top}
            y2={top + plotH}
            stroke={MUTED}
            strokeWidth="1"
          />
        )}
        {hoverIndex != null && (
          <circle
            cx={xAt(hoverIndex)}
            cy={yAt(days[hoverIndex].revenue)}
            r="4"
            fill={MARK}
            stroke="#ffffff"
            strokeWidth="2"
          />
        )}

        <circle
          cx={xAt(last)}
          cy={yAt(days[last].revenue)}
          r="4"
          fill={MARK}
          stroke="#ffffff"
          strokeWidth="2"
        />
        <text
          x={Math.min(xAt(last), w - right - 4)}
          y={yAt(days[last].revenue) - 10}
          textAnchor="end"
          fontSize="11"
          fontWeight="600"
          fill={INK}
        >
          {formatNumber(days[last].revenue)}
        </text>
      </svg>

      {hovered && (
        <div
          className="pointer-events-none absolute top-2 z-10 border border-border bg-white px-3 py-2 text-xs shadow-sm"
          style={
            hoverIndex > days.length / 2
              ? { right: `${100 - (xAt(hoverIndex) / w) * 100 + 2}%` }
              : { left: `${(xAt(hoverIndex) / w) * 100 + 2}%` }
          }
        >
          <p className="font-semibold text-text">
            {formatNumber(hovered.revenue)} {currency}
          </p>
          <p className="mt-0.5 text-muted">
            {ordersLabel(formatNumber(hovered.orders))}
          </p>
          <p className="mt-0.5 text-muted">{formatDay(hovered.date)}</p>
        </div>
      )}
    </div>
  );
}
