"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getAdminStats } from "@/lib/api/orders";
import { loc } from "@/lib/i18n";
import {
  StatTile,
  HBarList,
  RevenueChart,
  localDayKey,
} from "@/components/shared/InsightCharts";

const STATUS_ORDER = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function DashboardInsights() {
  const t = useTranslations("adminDashboard.insights");
  const tStatus = useTranslations("adminDashboard.orders.status");
  const locale = useLocale();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revenueView, setRevenueView] = useState("chart");

  useEffect(() => {
    let cancelled = false;

    const fetchStats = async () => {
      try {
        const data = await getAdminStats();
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
    return <p className="text-sm text-muted">{t("loading")}</p>;
  }

  if (error) {
    return (
      <p className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
        {error}
      </p>
    );
  }

  if (!stats) return null;

  const { totals } = stats;

  if (totals.orders === 0) {
    return (
      <div className="border border-border bg-white px-4 py-10 text-center">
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
    <div className="space-y-6">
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
            title={t("revenueTitle")}
            currency={t("currency")}
            ordersLabel={(count) => t("tooltipOrders", { count })}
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
            <p className="text-sm text-muted">{t("noData")}</p>
          ) : (
            <HBarList rows={productRows} formatNumber={formatNumber} />
          )}
        </div>
      </div>

      <div className="border border-border bg-white p-4">
        <h2 className="mb-4 text-sm font-semibold text-text">
          {t("topStoresTitle")}
        </h2>
        {stats.topStores.length === 0 ? (
          <p className="text-sm text-muted">{t("noData")}</p>
        ) : (
          <div className="overflow-x-auto border border-border">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-bg text-text">
                <tr>
                  <th className="px-3 py-2 font-medium">{t("storesTable.store")}</th>
                  <th className="px-3 py-2 font-medium">{t("storesTable.orders")}</th>
                  <th className="px-3 py-2 font-medium">{t("storesTable.itemsSold")}</th>
                  <th className="px-3 py-2 font-medium">{t("storesTable.revenue")}</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {stats.topStores.map((store) => (
                  <tr
                    key={String(store._id)}
                    className="border-b border-border last:border-b-0"
                  >
                    <td className="px-3 py-2 text-text">
                      {loc(store, "name", locale) || t("unknownStore")}
                    </td>
                    <td className="px-3 py-2 text-muted">
                      {formatNumber(store.orders)}
                    </td>
                    <td className="px-3 py-2 text-muted">{formatNumber(store.qty)}</td>
                    <td className="px-3 py-2 text-text">
                      {formatNumber(store.revenue)} {t("currency")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
