"use client";

import { Fragment, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { getMyStoreOrders, updateOrderStatus } from "@/lib/api/orders";
import { loc } from "@/lib/i18n";
import ConfirmModal from "@/components/ui/ConfirmModal";

// Sellers may only move an order forward to confirmed or cancelled.
// "pending" is the default an order starts in, never something they can set back to.
const statusOptions = ["confirmed", "cancelled"];

const statusStyles = {
  pending: "border-amber-300 bg-amber-50 text-amber-700",
  confirmed: "border-blue-300 bg-blue-50 text-blue-700",
  // shipped: "border-violet-300 bg-violet-50 text-violet-700",
  delivered: "border-green-300 bg-green-50 text-green-700",
  cancelled: "border-red-300 bg-red-50 text-red-700",
};

export default function OrdersList() {
  const t = useTranslations("sellerOrdersList");
  const locale = useLocale();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [pendingChange, setPendingChange] = useState(null);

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

  const handleConfirmStatusChange = async () => {
    if (!pendingChange) return;
    const { orderId, status } = pendingChange;
    setPendingChange(null);
    await handleStatusChange(orderId, status);
  };

  const formatDate = (value) =>
    new Date(value).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  // A seller decides once, while the order is still pending. After that the
  // status is final for them and shows as a read-only badge.
  const renderStatusControl = (order) =>
    order.status !== "pending" ? (
      <span
        className={`inline-block border px-2 py-0.5 text-xs font-medium ${
          statusStyles[order.status] || "border-border bg-white text-text"
        }`}
      >
        {t(`status.${order.status}`)}
      </span>
    ) : (
      <select
        value={order.status}
        disabled={pendingId === order._id}
        onChange={(e) =>
          setPendingChange({ orderId: order._id, status: e.target.value })
        }
        className={`border px-2 py-1 text-xs font-medium outline-none disabled:opacity-60 ${
          statusStyles[order.status] || "border-border bg-white text-text"
        }`}
      >
        {/* Current (pending) state stays visible but cannot be re-selected */}
        <option value={order.status} disabled>
          {t(`status.${order.status}`)}
        </option>
        {statusOptions.map((status) => (
          <option key={status} value={status}>
            {t(`status.${status}`)}
          </option>
        ))}
      </select>
    );

  const renderOrderDetails = (order) => (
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
              <span className="text-muted">{item.price * item.qty}</span>
            </li>
          ))}
        </ul>

        <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
          <div className="flex items-center justify-between gap-4 text-muted">
            <span>{t("totals.subtotal")}</span>
            <span>{order.storeSubtotal}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-muted">
            <span>{t("totals.shipping")}</span>
            <span>{order.shippingPrice}</span>
          </div>
          <div className="flex items-center justify-between gap-4 font-medium text-text">
            <span>{t("totals.total")}</span>
            <span>{order.storeTotal}</span>
          </div>
        </div>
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
          <p className="mt-1 text-xs text-muted">{order.address.notes}</p>
        )}
        <p className="mt-2 text-xs text-muted" dir="ltr">
          {order.customer?.email}
        </p>
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-text">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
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
        <>
          {/* Mobile: order cards */}
          <div className="space-y-4 md:hidden">
            {orders.map((order) => {
              const isExpanded = expandedId === order._id;

              return (
                <div key={order._id} className="border border-border bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-text">{order.orderNumber}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    {renderStatusControl(order)}
                  </div>

                  <div className="mt-3 text-sm text-text">
                    {order.customer?.fullName}
                    <div className="text-xs text-muted" dir="ltr">
                      {order.customer?.phone}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-muted">
                      {t("itemsCount", { count: order.items?.length || 0 })}
                    </span>
                    <span className="font-medium text-text">{order.storeTotal}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : order._id)}
                    className="mt-3 flex w-full items-center justify-center gap-1 border border-border px-3 py-1.5 text-xs font-medium text-muted transition hover:border-primary hover:text-text"
                  >
                    {isExpanded ? (
                      <FiChevronUp size={12} />
                    ) : (
                      <FiChevronDown size={12} />
                    )}
                    {isExpanded ? t("hideDetails") : t("details")}
                  </button>

                  {isExpanded && (
                    <div className="mt-4 border-t border-border pt-4">
                      {renderOrderDetails(order)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop: table */}
          <div className="max-sm:hidden sm:hidden overflow-x-auto border border-border bg-white md:block">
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
                        <td className="px-4 py-3">{renderStatusControl(order)}</td>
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
                            {renderOrderDetails(order)}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmModal
        open={Boolean(pendingChange)}
        title={t("statusModal.title")}
        description={
          pendingChange
            ? pendingChange.status === "delivered"
              ? t("statusModal.descriptionDelivered")
              : t("statusModal.description", {
                  status: t(`status.${pendingChange.status}`),
                })
            : ""
        }
        confirmLabel={t("statusModal.confirm")}
        cancelLabel={t("statusModal.cancel")}
        loading={pendingId === pendingChange?.orderId}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setPendingChange(null)}
      />
    </div>
  );
}
