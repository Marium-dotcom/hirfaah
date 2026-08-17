"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getMyBalance } from "@/lib/api/settlements";

const typeStyles = {
  sale: "text-secondary",
  payout: "text-secondary",
  service_fee: "text-red-700",
  collection: "text-red-700",
  adjustment: "text-text",
  commission: "text-muted",
};

export default function SellerBalance() {
  const t = useTranslations("sellerBalance");
  const locale = useLocale();

  const [summary, setSummary] = useState(null);
  const [entries, setEntries] = useState([]);
  const [pending, setPending] = useState({ count: 0, fees: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchBalance = async () => {
      setLoading(true);
      try {
        const data = await getMyBalance();
        if (cancelled) return;
        setSummary(data.summary);
        setEntries(data.entries || []);
        setPending(data.pending || { count: 0, fees: 0 });
        setError("");
      } catch (err) {
        if (!cancelled) setError(err.message || t("errors.fetchFailed"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchBalance();

    return () => {
      cancelled = true;
    };
  }, [t]);

  const formatNumber = (value) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      value || 0
    );

  const formatDate = (value) =>
    new Date(value).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-text">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      </div>

      {error && (
        <p className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-muted">{t("loading")}</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="border border-border bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                {t("owedToYou")}
              </p>
              <p className="mt-2 text-xl font-semibold text-secondary">
                {formatNumber(summary.owedToStore)}{" "}
                <span className="text-sm font-normal text-muted">{t("currency")}</span>
              </p>
              <p className="mt-1 text-xs text-muted">{t("owedToYouNote")}</p>
            </div>
            <div className="border border-border bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                {t("owedByYou")}
              </p>
              <p className="mt-2 text-xl font-semibold text-red-700">
                {formatNumber(summary.owedByStore)}{" "}
                <span className="text-sm font-normal text-muted">{t("currency")}</span>
              </p>
              <p className="mt-1 text-xs text-muted">{t("owedByYouNote")}</p>
            </div>
          </div>

          {pending.count > 0 && (
            <div className="border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-text">
              <p className="font-medium">{t("pending.title", { count: pending.count })}</p>
              <p className="mt-1 text-xs text-muted">
                {t("pending.note", { fees: formatNumber(pending.fees), currency: t("currency") })}
              </p>
            </div>
          )}

          <div className="border border-border bg-white">
            <div className="border-b border-border px-6 py-4">
              <h2 className="text-base font-semibold text-text">{t("statement.title")}</h2>
            </div>

            {entries.length === 0 ? (
              <p className="px-6 py-6 text-sm text-muted">{t("statement.empty")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-bg text-text">
                    <tr>
                      <th className="px-4 py-3 font-medium">{t("statement.date")}</th>
                      <th className="px-4 py-3 font-medium">{t("statement.type")}</th>
                      <th className="px-4 py-3 font-medium">{t("statement.order")}</th>
                      <th className="px-4 py-3 font-medium">{t("statement.amount")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={entry._id} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 text-muted">{formatDate(entry.createdAt)}</td>
                        <td className={`px-4 py-3 ${typeStyles[entry.type] || "text-text"}`}>
                          {t(`types.${entry.type}`)}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {entry.orderNumber || entry.note || "—"}
                        </td>
                        <td className="px-4 py-3 text-text">
                          {formatNumber(entry.amount)} {t("currency")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
