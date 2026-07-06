"use client";

import { Fragment, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { getMyStoreOrders } from "@/lib/api/orders";
import { loc } from "@/lib/i18n";

const statusStyles = {
  pending: "border-amber-300 bg-amber-50 text-amber-700",
  confirmed: "border-blue-300 bg-blue-50 text-blue-700",
  shipped: "border-violet-300 bg-violet-50 text-violet-700",
  delivered: "border-green-300 bg-green-50 text-green-700",
  cancelled: "border-red-300 bg-red-50 text-red-700",
};

export default function OrdersList() {
  const t = useTranslations("sellerOrdersList");
  const locale = useLocale();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      try {
        const data = await getMyStoreOrders();
        if (!cancelled) setOrders(data.orders || []);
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
  }, [t]);

  const formatDate = (value) =>
    new Date(value).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-text">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
      </div>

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
                <th className="px-4 py-3 font-medium">{t("table.order")}</th>
                <th className="px-4 py-3 font-medium">{t("table.date")}</th>
                <th className="px-4 py-3 font-medium">{t("table.customer")}</th>
                <th className="px-4 py-3 font-medium">{t("table.items")}</th>
                <th className="px-4 py-3 font-medium">{t("table.total")}</th>
                <th className="px-4 py-3 font-medium">{t("table.status")}</th>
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
                        {t("itemsCount", { count: order.items?.length || 0 })}
                      </td>
                      <td className="px-4 py-3 text-text">{order.storeTotal}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block border px-2 py-0.5 text-xs font-medium ${
                            statusStyles[order.status] ||
                            "border-border bg-bg text-muted"
                          }`}
                        >
                          {t(`status.${order.status}`)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : order._id)
                          }
                          className="flex items-center gap-1 border border-border px-3 py-1.5 text-xs font-medium text-muted transition hover:border-primary hover:text-text"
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
                        <td colSpan={7} className="px-4 py-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                                {t("table.items")}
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
    </div>
  );
}
