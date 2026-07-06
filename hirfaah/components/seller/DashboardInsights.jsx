"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getMyStoreStats } from "@/lib/api/orders";
import { loc } from "@/lib/i18n";

// Brand gold darkened to pass 3:1 mark contrast on white (base --primary is 1.68:1)
const MARK = "#a8862a";
const GRID = "#EFEDEA";
const INK = "#4E4B48";
const MUTED = "#716E6A";

const STATUS_ORDER = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

const CHART = { w: 640, h: 240, top: 16, right: 16, bottom: 28, left: 48 };

const niceCeil = (value) => {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5, 10]) {
    if (value <= step * power) return step * power;
  }
  return 10 * power;
};

const localDayKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

function StatTile({ label, value }) {
  return (
    <div className="border border-border bg-white px-4 py-4">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-text">{value}</p>
    </div>
  );
}

function HBarList({ rows, formatNumber }) {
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

function RevenueChart({ days, formatNumber, formatDay, t }) {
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
        aria-label={t("revenueTitle")}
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
            {formatNumber(hovered.revenue)} {t("currency")}
          </p>
          <p className="mt-0.5 text-muted">
            {t("tooltipOrders", { count: formatNumber(hovered.orders) })}
          </p>
          <p className="mt-0.5 text-muted">{formatDay(hovered.date)}</p>
        </div>
      )}
    </div>
  );
}

export default function DashboardInsights() {
  const t = useTranslations("sellerDashboard.insights");
  const tStatus = useTranslations("sellerOrdersList.status");
  const locale = useLocale();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revenueView, setRevenueView] = useState("chart");

  useEffect(() => {
    let cancelled = false;

    const fetchStats = async () => {
      try {
        const data = await getMyStoreStats();
        if (!cancelled) setStats(data.stats);
      } catch (err) {
        if (!cancelled) setError(err.message || t("errors.fetchFailed"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, [t]);

  const formatNumber = (value) => new Intl.NumberFormat(locale).format(value);

  const formatDay = (date) =>
    date.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
      month: "short",
      day: "numeric",
    });

  const days = useMemo(() => {
    if (!stats) return [];
    const byKey = new Map(stats.daily.map((d) => [d._id, d]));
    const result = [];

    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);
      const key = localDayKey(date);
      const entry = byKey.get(key);
      result.push({
        key,
        date,
        revenue: entry?.revenue || 0,
        orders: entry?.orders || 0,
      });
    }

    return result;
  }, [stats]);

  if (loading) {
    return <p className="mt-8 text-sm text-muted">{t("loading")}</p>;
  }

  if (error) {
    return (
      <p className="mt-8 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
        {error}
      </p>
    );
  }

  if (!stats) return null;

  const { totals } = stats;

  if (totals.orders === 0) {
    return (
      <div className="mt-8 border border-border bg-white px-4 py-10 text-center">
        <p className="text-sm text-muted">{t("empty")}</p>
      </div>
    );
  }

  const statusRows = STATUS_ORDER.map((status) => ({
    key: status,
    label: tStatus(status),
    value: stats.byStatus.find((s) => s._id === status)?.count || 0,
  })).filter((row) => row.value > 0);

  const productRows = stats.topProducts.map((p) => ({
    key: String(p._id),
    label: loc(p, "name", locale),
    value: p.revenue,
    suffix: t("currency"),
  }));

  return (
    <div className="mt-8 space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label={t("kpi.orders")} value={formatNumber(totals.orders)} />
        <StatTile
          label={t("kpi.revenue")}
          value={`${formatNumber(totals.revenue)} ${t("currency")}`}
        />
        <StatTile label={t("kpi.itemsSold")} value={formatNumber(totals.itemsSold)} />
        <StatTile label={t("kpi.pending")} value={formatNumber(totals.pending)} />
      </div>

      <div className="border border-border bg-white p-4">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-text">{t("revenueTitle")}</h2>
          <button
            type="button"
            onClick={() =>
              setRevenueView((prev) => (prev === "chart" ? "table" : "chart"))
            }
            className="border border-border px-3 py-1 text-xs font-medium text-muted transition hover:border-primary hover:text-text"
          >
            {revenueView === "chart" ? t("viewTable") : t("viewChart")}
          </button>
        </div>

        {revenueView === "chart" ? (
          <RevenueChart
            days={days}
            formatNumber={formatNumber}
            formatDay={formatDay}
            t={t}
          />
        ) : (
          <div className="max-h-64 overflow-y-auto border border-border">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 border-b border-border bg-bg text-text">
                <tr>
                  <th className="px-3 py-2 font-medium">{t("table.date")}</th>
                  <th className="px-3 py-2 font-medium">{t("table.orders")}</th>
                  <th className="px-3 py-2 font-medium">{t("table.revenue")}</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {days.map((d) => (
                  <tr key={d.key} className="border-b border-border last:border-b-0">
                    <td className="px-3 py-1.5 text-muted">{formatDay(d.date)}</td>
                    <td className="px-3 py-1.5 text-text">{formatNumber(d.orders)}</td>
                    <td className="px-3 py-1.5 text-text">{formatNumber(d.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-border bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold text-text">{t("statusTitle")}</h2>
          <HBarList rows={statusRows} formatNumber={formatNumber} />
        </div>

        <div className="border border-border bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold text-text">
            {t("topProductsTitle")}
          </h2>
          {productRows.length === 0 ? (
            <p className="text-sm text-muted">{t("noProducts")}</p>
          ) : (
            <HBarList rows={productRows} formatNumber={formatNumber} />
          )}
        </div>
      </div>
    </div>
  );
}
