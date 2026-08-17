"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getAdminSettlementsOverview } from "@/lib/api/settlements";
import { loc } from "@/lib/i18n";
import StoreSettlementModal from "./StoreSettlementModal";

export default function FinanceOverview() {
  const t = useTranslations("adminFinance");
  const locale = useLocale();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeStore, setActiveStore] = useState(null);

  // Used for user-triggered refreshes (after a settlement action) -- the
  // mount effect below has its own copy so it can guard against setting
  // state after unmount, which this plain version doesn't need to do.
  const reload = async () => {
    try {
      const data = await getAdminSettlementsOverview();
      setOverview(data);
      setError("");
    } catch (err) {
      setError(err.message || t("errors.fetchFailed"));
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchOverview = async () => {
      setLoading(true);
      try {
        const data = await getAdminSettlementsOverview();
        if (cancelled) return;
        setOverview(data);
        setError("");
      } catch (err) {
        if (!cancelled) setError(err.message || t("errors.fetchFailed"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchOverview();

    return () => {
      cancelled = true;
    };
  }, [t]);

  const formatNumber = (value) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      value || 0
    );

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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card
              label={t("cards.revenueEarned")}
              note={t("cards.revenueEarnedNote")}
              amount={overview.totals.revenueEarned}
              currency={t("currency")}
              formatNumber={formatNumber}
            />
            <Card
              label={t("cards.revenuePending")}
              note={t("cards.revenuePendingNote")}
              amount={overview.totals.revenuePending}
              currency={t("currency")}
              formatNumber={formatNumber}
            />
            <Card
              label={t("cards.owedToStores")}
              note={t("cards.owedToStoresNote")}
              amount={overview.totals.owedToStores}
              currency={t("currency")}
              formatNumber={formatNumber}
            />
            <Card
              label={t("cards.owedByStores")}
              note={t("cards.owedByStoresNote")}
              amount={overview.totals.owedByStores}
              currency={t("currency")}
              formatNumber={formatNumber}
            />
          </div>

          <div className="border border-border bg-white">
            <div className="border-b border-border px-6 py-4">
              <h2 className="text-base font-semibold text-text">{t("stores.title")}</h2>
            </div>

            {overview.byStore.length === 0 ? (
              <p className="px-6 py-6 text-sm text-muted">{t("stores.empty")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-bg text-text">
                    <tr>
                      <th className="px-4 py-3 font-medium">{t("stores.store")}</th>
                      <th className="px-4 py-3 font-medium">{t("stores.owner")}</th>
                      <th className="px-4 py-3 font-medium">{t("stores.balance")}</th>
                      <th className="px-4 py-3">{t("stores.action")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.byStore.map((row) => (
                      <tr key={row.store._id} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 text-text">{loc(row.store, "name", locale)}</td>
                        <td className="px-4 py-3 text-muted">
                          {row.seller?.name || row.seller?.email || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <BalanceCell
                            netBalance={row.netBalance}
                            currency={t("currency")}
                            formatNumber={formatNumber}
                            weOwe={t("modal.weOwe")}
                            theyOwe={t("modal.theyOwe")}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setActiveStore(row.store)}
                            className="border border-border bg-white px-3 py-1.5 text-xs font-medium text-muted transition hover:border-primary hover:text-text"
                          >
                            {t("stores.manage")}
                          </button>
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

      {activeStore && (
        <StoreSettlementModal
          store={activeStore}
          onClose={() => setActiveStore(null)}
          onSettled={reload}
        />
      )}
    </div>
  );
}

function Card({ label, note, amount, currency, formatNumber }) {
  return (
    <div className="border border-border bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-xl font-semibold text-text">
        {formatNumber(amount)} <span className="text-sm font-normal text-muted">{currency}</span>
      </p>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </div>
  );
}

function BalanceCell({ netBalance, currency, formatNumber, weOwe, theyOwe }) {
  if (netBalance === 0) {
    return (
      <span className="text-text">
        {formatNumber(0)} {currency}
      </span>
    );
  }

  if (netBalance > 0) {
    return (
      <span className="text-secondary" title={weOwe}>
        +{formatNumber(netBalance)} {currency}
      </span>
    );
  }

  return (
    <span className="text-red-700" title={theyOwe}>
      -{formatNumber(Math.abs(netBalance))} {currency}
    </span>
  );
}
