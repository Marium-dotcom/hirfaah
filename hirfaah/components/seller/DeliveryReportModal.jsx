"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiCheckCircle, FiXCircle } from "react-icons/fi";

// Lets a seller tell the admin whether a confirmed order reached the
// customer. The note matters most on a failed delivery, so it is offered
// either way but never required.
//
// Mounted only while a report is open, so every report starts from a clean
// slate -- nothing is pre-picked, and the choice has to be deliberate.
export default function DeliveryReportModal({
  orderNumber,
  current,
  loading = false,
  error = "",
  onSubmit,
  onCancel,
}) {
  const t = useTranslations("sellerOrdersList.deliveryReport");
  const [status, setStatus] = useState(null);
  const [note, setNote] = useState("");

  const choices = [
    {
      value: "delivered",
      Icon: FiCheckCircle,
      label: t("status.delivered"),
      hint: t("modal.deliveredHint"),
      selected: "border-green-500 bg-green-50 text-green-800",
    },
    {
      value: "not_delivered",
      Icon: FiXCircle,
      label: t("status.not_delivered"),
      hint: t("modal.notDeliveredHint"),
      selected: "border-red-400 bg-red-50 text-red-800",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md border border-border bg-white p-6">
        <h3 className="text-lg font-semibold text-text">{t("modal.title")}</h3>
        <p className="mt-2 text-sm text-muted">
          {t("modal.description", { orderNumber })}
        </p>

        {current && (
          <p className="mt-3 border border-border bg-bg px-3 py-2 text-xs text-muted">
            {t("modal.currentReport", { status: t(`status.${current}`) })}
          </p>
        )}

        <div className="mt-5 space-y-2">
          {choices.map(({ value, Icon, label, hint, selected }) => (
            <button
              key={value}
              type="button"
              disabled={loading || current === value}
              onClick={() => setStatus(value)}
              className={`flex w-full items-start gap-3 border px-3 py-3 text-start transition disabled:cursor-not-allowed disabled:opacity-50 ${
                status === value
                  ? selected
                  : "border-border bg-white text-text hover:border-primary"
              }`}
            >
              <Icon size={18} className="mt-0.5 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{label}</span>
                <span className="mt-0.5 block text-xs text-muted">{hint}</span>
              </span>
            </button>
          ))}
        </div>

        <label className="mt-4 block">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            {t("modal.noteLabel")}
          </span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={loading}
            rows={3}
            maxLength={500}
            placeholder={t("modal.notePlaceholder")}
            className="mt-1.5 w-full resize-none border border-border bg-white px-3 py-2 text-sm text-text outline-none transition focus:border-primary disabled:opacity-60"
          />
        </label>

        {error && (
          <p className="mt-3 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="border border-border bg-white px-4 py-2 text-sm font-medium text-text transition hover:bg-bg disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t("modal.cancel")}
          </button>

          <button
            type="button"
            onClick={() => onSubmit(status, note)}
            disabled={loading || !status}
            className="border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t("modal.sending") : t("modal.submit")}
          </button>
        </div>
      </div>
    </div>
  );
}
