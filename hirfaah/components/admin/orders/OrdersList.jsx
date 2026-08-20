"use client";

import { Fragment, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FiChevronDown, FiChevronUp, FiCheckCircle, FiXCircle } from "react-icons/fi";
import { getAdminOrders, updateOrderStatus } from "@/lib/api/orders";
import { loc } from "@/lib/i18n";

const PAGE_SIZE = 20;

const statusOptions = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

const statusStyles = {
  pending: "border-amber-300 bg-amber-50 text-amber-700",
  confirmed: "border-blue-300 bg-blue-50 text-blue-700",
  shipped: "border-violet-300 bg-violet-50 text-violet-700",
  delivered: "border-green-300 bg-green-50 text-green-700",
  cancelled: "border-red-300 bg-red-50 text-red-700",
};

// What a seller reported back about their own part of the order. Advisory
// only -- the admin still sets the order's real status from the select.
const reportStyles = {
  delivered: {
    badge: "border-green-300 bg-green-50 text-green-700",
    panel: "border-green-300 bg-green-50",
    Icon: FiCheckCircle,
  },
  not_delivered: {
    badge: "border-red-300 bg-red-50 text-red-700",
    panel: "border-red-300 bg-red-50",
    Icon: FiXCircle,
  },
};

export default function OrdersList() {
  const t = useTranslations("adminDashboard.orders");
  const locale = useLocale();
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      setLoading(true);

      try {
        const data = await getAdminOrders({ page, limit: PAGE_SIZE });
        if (cancelled) return;
        setOrders(data.orders || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
        setError("");
      } catch (err) {
        if (!cancelled) setError(err.message || t("errors.fetchFailed"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [page, t]);

  const handleStatusChange = async (orderId, status) => {
    setPendingId(orderId);
    setMessage("");
    setError("");

    try {
      const data = await updateOrderStatus(orderId, status);

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status: data.order?.status || status } : order
        )
      );
      setMessage(t("statusUpdated"));
    } catch (err) {
      setError(err.message || t("errors.updateFailed"));
    } finally {
      setPendingId(null);
    }
  };

  const formatDate = (value) =>
    new Date(value).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const formatNumber = (value) => new Intl.NumberFormat(locale).format(value);

  const formatDateTime = (value) =>
    new Date(value).toLocaleString(locale === "ar" ? "ar-EG" : "en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <div className="w-full border border-border bg-bg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
        <p className="mt-2 text-sm text-muted">
          {t("subtitle", { total: formatNumber(total) })}
        </p>
      </div>

      {message && (
        <p className="mb-4 border border-primary bg-primary/10 px-3 py-2 text-sm text-text">
          {message}
        </p>
      )}

      {error && (
        <p className="mb-4 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-muted">{t("loading")}</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-muted">{t("empty")}</p>
      ) : (
        <div className="overflow-x-auto border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-bg text-text">
              <tr>
                <th className="px-4 py-3 font-medium">{t("colOrder")}</th>
                <th className="px-4 py-3 font-medium">{t("colDate")}</th>
                <th className="px-4 py-3 font-medium">{t("colCustomer")}</th>
                <th className="px-4 py-3 font-medium">{t("colItems")}</th>
                <th className="px-4 py-3 font-medium">{t("colTotal")}</th>
                <th className="px-4 py-3 font-medium">{t("colStatus")}</th>
                <th className="px-4 py-3 font-medium">
                  {t("deliveryReport.column")}
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isExpanded = expandedId === order._id;

                return (
                  <Fragment key={order._id}>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3 font-medium text-text">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-text">
                        {order.customer?.fullName}
                        <div className="text-xs text-muted" dir="ltr">
                          {order.customer?.phone}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {formatNumber(order.items?.length || 0)}
                      </td>
                      <td className="px-4 py-3 text-text">{order.total}</td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          disabled={pendingId === order._id}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                          className={`border px-2 py-1 text-xs font-medium outline-none disabled:opacity-60 ${
                            statusStyles[order.status] ||
                            "border-border bg-white text-text"
                          }`}
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {t(`status.${status}`)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        {order.deliveryReports?.length ? (
                          <div className="space-y-1">
                            {order.deliveryReports.map((report) => (
                              <span
                                key={String(report.store?._id || report.store)}
                                className={`block w-fit border px-2 py-0.5 text-xs font-medium ${
                                  reportStyles[report.status]?.badge ||
                                  "border-border bg-white text-text"
                                }`}
                              >
                                {t(`deliveryReport.status.${report.status}`)}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : order._id)
                          }
                          className="flex items-center gap-1 border border-border bg-white px-3 py-1.5 text-xs font-medium text-muted transition hover:border-primary hover:text-text"
                        >
                          {isExpanded ? (
                            <FiChevronUp size={12} />
                          ) : (
                            <FiChevronDown size={12} />
                          )}
                          {isExpanded ? t("hideDetails") : t("details")}
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="border-b border-border bg-bg/50">
                        <td colSpan={8} className="px-4 py-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                                {t("colItems")}
                              </p>
                              <ul className="space-y-1">
                                {order.items?.map((item, index) => (
                                  <li
                                    key={`${item.product}-${index}`}
                                    className="flex items-center justify-between gap-4 text-sm text-text"
                                  >
                                    <span>
                                      {loc(item, "name", locale)}
                                      <span className="text-muted"> × {item.qty}</span>
                                      {item.store?.name && (
                                        <span className="text-xs text-muted">
                                          {" — "}
                                          {loc(item.store, "name", locale)}
                                        </span>
                                      )}
                                    </span>
                                    <span className="text-muted">
                                      {item.price * item.qty}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                                {t("address")}
                              </p>
                              <p className="text-sm text-text">
                                {[
                                  order.address?.street,
                                  order.address?.building,
                                  order.address?.city,
                                  order.address?.governorate,
                                ]
                                  .filter(Boolean)
                                  .join("، ")}
                              </p>
                              {order.address?.notes && (
                                <p className="mt-1 text-xs text-muted">
                                  {order.address.notes}
                                </p>
                              )}
                              <p className="mt-2 text-xs text-muted" dir="ltr">
                                {order.customer?.email}
                              </p>
                            </div>
                          </div>

                          {order.deliveryReports?.length > 0 && (
                            <div className="mt-4 border-t border-border pt-4">
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                                {t("deliveryReport.heading")}
                              </p>

                              <div className="space-y-2">
                                {order.deliveryReports.map((report) => {
                                  const style = reportStyles[report.status];
                                  const Icon = style?.Icon;

                                  return (
                                    <div
                                      key={String(report.store?._id || report.store)}
                                      className={`flex items-start gap-3 border px-3 py-3 ${
                                        style?.panel || "border-border bg-white"
                                      }`}
                                    >
                                      {Icon && <Icon size={18} className="mt-0.5 shrink-0" />}

                                      <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-text">
                                          {t(`deliveryReport.message.${report.status}`, {
                                            store:
                                              loc(report.store, "name", locale) ||
                                              report.seller?.name ||
                                              "—",
                                          })}
                                        </p>

                                        {report.note && (
                                          <p className="mt-1.5 border-s-2 border-border ps-2 text-sm text-text">
                                            {report.note}
                                          </p>
                                        )}

                                        <p className="mt-1.5 text-[11px] text-muted">
                                          {t("deliveryReport.reportedBy", {
                                            seller: report.seller?.name || "—",
                                            date: formatDateTime(report.reportedAt),
                                          })}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              <p className="mt-2 text-xs text-muted">
                                {t("deliveryReport.hint")}
                              </p>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              setExpandedId(null);
              setPage((prev) => Math.max(prev - 1, 1));
            }}
            className="border border-border bg-white px-4 py-2 text-sm font-medium text-text transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:text-muted/50 disabled:hover:border-border"
          >
            {t("pagination.prev")}
          </button>

          <span className="text-sm text-muted">
            {t("pagination.pageOf", {
              page: formatNumber(page),
              pages: formatNumber(pages),
            })}
          </span>

          <button
            type="button"
            disabled={page >= pages}
            onClick={() => {
              setExpandedId(null);
              setPage((prev) => Math.min(prev + 1, pages));
            }}
            className="border border-border bg-white px-4 py-2 text-sm font-medium text-text transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:text-muted/50 disabled:hover:border-border"
          >
            {t("pagination.next")}
          </button>
        </nav>
      )}
    </div>
  );
}
