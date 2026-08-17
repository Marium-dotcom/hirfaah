"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FiX } from "react-icons/fi";
import {
  getStoreSettlements,
  recordPayout,
  recordCollection,
  recordAdjustment,
} from "@/lib/api/settlements";
import { loc } from "@/lib/i18n";

const typeStyles = {
  sale: "text-secondary",
  payout: "text-secondary",
  service_fee: "text-red-700",
  collection: "text-red-700",
  adjustment: "text-text",
  commission: "text-muted",
};

export default function StoreSettlementModal({ store, onClose, onSettled }) {
  const t = useTranslations("adminFinance");
  const locale = useLocale();

  const [summary, setSummary] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [payoutForm, setPayoutForm] = useState({ amount: "", note: "" });
  const [collectionForm, setCollectionForm] = useState({ amount: "", note: "" });
  const [adjustmentForm, setAdjustmentForm] = useState({ amount: "", note: "" });
  const [submitting, setSubmitting] = useState("");
  const [actionError, setActionError] = useState("");

  const formatNumber = (value) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      value || 0
    );

  // Used to refresh after a settlement action -- the mount effect below has
  // its own copy so it can guard against setting state after unmount,
  // which this plain version (called from a click handler, not an effect)
  // doesn't need to do.
  const reload = async () => {
    try {
      const data = await getStoreSettlements(store._id);
      setSummary(data.summary);
      setEntries(data.entries || []);
      setError("");
    } catch (err) {
      setError(err.message || t("errors.fetchFailed"));
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchDetail = async () => {
      setLoading(true);
      try {
        const data = await getStoreSettlements(store._id);
        if (cancelled) return;
        setSummary(data.summary);
        setEntries(data.entries || []);
        setError("");
      } catch (err) {
        if (!cancelled) setError(err.message || t("errors.fetchFailed"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchDetail();

    return () => {
      cancelled = true;
    };
  }, [store._id, t]);

  const runAction = async (key, action, form, resetForm) => {
    setSubmitting(key);
    setActionError("");
    try {
      const payload = { note: form.note };
      if (form.amount !== "") payload.amount = Number(form.amount);
      await action(store._id, payload);
      resetForm();
      await reload();
      onSettled?.();
    } catch (err) {
      setActionError(err.message || t("errors.settleFailed"));
    } finally {
      setSubmitting("");
    }
  };

  const formatDate = (value) =>
    new Date(value).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-base font-semibold text-text">{loc(store, "name", locale)}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted transition hover:text-text"
            aria-label={t("modal.close")}
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="space-y-6 px-6 py-5">
          {error && (
            <p className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {loading ? (
            <p className="text-sm text-muted">{t("loading")}</p>
          ) : (
            <>
              <div className="border border-border p-4 text-sm">
                {summary.netBalance === 0 ? (
                  <p className="text-text">
                    {formatNumber(0)} {t("currency")}
                  </p>
                ) : summary.netBalance > 0 ? (
                  <p className="text-text">
                    {t("modal.weOwe")}:{" "}
                    <span className="font-semibold text-secondary">
                      {formatNumber(summary.netBalance)} {t("currency")}
                    </span>
                  </p>
                ) : (
                  <p className="text-text">
                    {t("modal.theyOwe")}:{" "}
                    <span className="font-semibold text-red-700">
                      {formatNumber(Math.abs(summary.netBalance))} {t("currency")}
                    </span>
                  </p>
                )}
              </div>

              {actionError && (
                <p className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {actionError}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <ActionForm
                  title={t("modal.record_payout")}
                  amountPlaceholder={t("modal.amountPlaceholder")}
                  notePlaceholder={t("modal.notePlaceholder")}
                  recordLabel={t("modal.record")}
                  savingLabel={t("modal.saving")}
                  form={payoutForm}
                  setForm={setPayoutForm}
                  submitting={submitting === "payout"}
                  disabled={summary.owedToStore <= 0}
                  onSubmit={() =>
                    runAction("payout", recordPayout, payoutForm, () =>
                      setPayoutForm({ amount: "", note: "" })
                    )
                  }
                />
                <ActionForm
                  title={t("modal.record_collection")}
                  amountPlaceholder={t("modal.amountPlaceholder")}
                  notePlaceholder={t("modal.notePlaceholder")}
                  recordLabel={t("modal.record")}
                  savingLabel={t("modal.saving")}
                  form={collectionForm}
                  setForm={setCollectionForm}
                  submitting={submitting === "collection"}
                  disabled={summary.owedByStore <= 0}
                  onSubmit={() =>
                    runAction("collection", recordCollection, collectionForm, () =>
                      setCollectionForm({ amount: "", note: "" })
                    )
                  }
                />
                <ActionForm
                  title={t("modal.record_adjustment")}
                  amountPlaceholder={t("modal.amountPlaceholder")}
                  notePlaceholder={t("modal.noteRequired")}
                  recordLabel={t("modal.record")}
                  savingLabel={t("modal.saving")}
                  form={adjustmentForm}
                  setForm={setAdjustmentForm}
                  submitting={submitting === "adjustment"}
                  noteRequired
                  onSubmit={() =>
                    runAction("adjustment", recordAdjustment, adjustmentForm, () =>
                      setAdjustmentForm({ amount: "", note: "" })
                    )
                  }
                />
              </div>

              <div>
                {entries.length === 0 ? (
                  <p className="text-sm text-muted">{t("modal.empty")}</p>
                ) : (
                  <div className="overflow-x-auto border border-border">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border bg-bg text-text">
                        <tr>
                          <th className="px-3 py-2 font-medium">{t("modal.date")}</th>
                          <th className="px-3 py-2 font-medium">{t("modal.type")}</th>
                          <th className="px-3 py-2 font-medium">{t("modal.order")}</th>
                          <th className="px-3 py-2 font-medium">{t("modal.amount")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entries.map((entry) => (
                          <tr key={entry._id} className="border-b border-border last:border-0">
                            <td className="px-3 py-2 text-muted">{formatDate(entry.createdAt)}</td>
                            <td className={`px-3 py-2 ${typeStyles[entry.type] || "text-text"}`}>
                              {t(`types.${entry.type}`)}
                            </td>
                            <td className="px-3 py-2 text-muted">
                              {entry.orderNumber || entry.note || "—"}
                            </td>
                            <td className="px-3 py-2 text-text">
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
      </div>
    </div>
  );
}

function ActionForm({
  title,
  amountPlaceholder,
  notePlaceholder,
  recordLabel,
  savingLabel,
  form,
  setForm,
  submitting,
  disabled,
  noteRequired,
  onSubmit,
}) {
  const canSubmit = !submitting && !disabled && (!noteRequired || form.note.trim().length > 0);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) onSubmit();
      }}
      className="flex flex-col gap-2 border border-border p-3"
    >
      <p className="text-xs font-medium text-text">{title}</p>
      <input
        type="number"
        step="0.01"
        inputMode="decimal"
        placeholder={amountPlaceholder}
        value={form.amount}
        onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
        className="border border-border px-2 py-1.5 text-sm outline-none focus:border-primary"
      />
      <input
        type="text"
        placeholder={notePlaceholder}
        value={form.note}
        onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
        className="border border-border px-2 py-1.5 text-sm outline-none focus:border-primary"
      />
      <button
        type="submit"
        disabled={!canSubmit}
        className="border border-primary bg-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? savingLabel : recordLabel}
      </button>
    </form>
  );
}
