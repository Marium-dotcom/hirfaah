"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { FiBell, FiShoppingBag, FiTruck, FiAlertTriangle } from "react-icons/fi";
import {
  getMyNotifications,
  getUnreadNotificationsCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/api/notifications";

const POLL_INTERVAL_MS = 60_000;
const PAGE_SIZE = 10;

export default function NotificationsBell() {
  const t = useTranslations("notifications");
  const locale = useLocale();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Snapshot of the current time, taken when a page loads, so relative
  // timestamps stay pure during render
  const [now, setNow] = useState(0);

  const containerRef = useRef(null);
  // Guards against duplicate fetches from rapid scroll events
  const loadingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const fetchCount = async () => {
      try {
        const data = await getUnreadNotificationsCount();
        if (!cancelled) setUnreadCount(data.unreadCount || 0);
      } catch {
        // Badge polling failures are non-fatal
      }
    };

    fetchCount();
    const id = setInterval(fetchCount, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const loadPage = useCallback(
    async (nextPage, { replace = false } = {}) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);
      setError("");

      try {
        const data = await getMyNotifications({ page: nextPage, limit: PAGE_SIZE });

        setNow(Date.now());
        setItems((prev) => {
          const base = replace ? [] : prev;
          const seen = new Set(base.map((n) => n._id));
          const fresh = (data.notifications || []).filter((n) => !seen.has(n._id));
          return [...base, ...fresh];
        });
        setPage(nextPage);
        setPages(data.pages || 1);
        if (typeof data.unreadCount === "number") setUnreadCount(data.unreadCount);
      } catch (err) {
        setError(err.message || t("loadError"));
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [t]
  );

  const toggleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next) loadPage(1, { replace: true });
  };

  const handleScroll = (e) => {
    const el = e.currentTarget;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 80;

    if (nearBottom && page < pages && !loadingRef.current) {
      loadPage(page + 1);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Keep the current state; the user can retry
    }
  };

  const handleItemClick = (notification) => {
    if (!notification.read) {
      markNotificationRead(notification._id).catch(() => {});
      setItems((prev) =>
        prev.map((n) => (n._id === notification._id ? { ...n, read: true } : n))
      );
      setUnreadCount((count) => Math.max(count - 1, 0));
    }

    setOpen(false);
    // Delivery reports are addressed to admins and are acted on from the
    // admin orders table; a new-order notice belongs to the seller.
    router.push(
      notification.type === "delivery_report"
        ? "/admin-dashboard/orders"
        : "/seller/orders"
    );
  };

  const formatTime = (value) => {
    const intlLocale = locale === "ar" ? "ar-EG" : "en-US";
    const date = new Date(value);
    const diffSeconds = Math.round((date.getTime() - now) / 1000);

    if (Math.abs(diffSeconds) > 7 * 86400) {
      return date.toLocaleDateString(intlLocale, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }

    if (Math.abs(diffSeconds) < 60) return t("justNow");

    const rtf = new Intl.RelativeTimeFormat(intlLocale, { numeric: "auto" });
    for (const [unit, seconds] of [
      ["day", 86400],
      ["hour", 3600],
      ["minute", 60],
    ]) {
      if (Math.abs(diffSeconds) >= seconds) {
        return rtf.format(Math.round(diffSeconds / seconds), unit);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        title={t("title")}
        aria-label={t("title")}
        className="relative flex h-10 w-10 items-center justify-center border border-border text-text transition hover:border-primary hover:text-primary"
      >
        <FiBell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -end-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 top-full z-50 mt-2 w-80 border border-border bg-white shadow-md">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold text-text">{t("title")}</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs font-medium text-secondary transition hover:text-primary"
              >
                {t("markAllRead")}
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto" onScroll={handleScroll}>
            {error && (
              <p className="border-b border-border bg-red-50 px-4 py-3 text-xs text-red-700">
                {error}
              </p>
            )}

            {items.length === 0 && !loading && !error ? (
              <p className="px-4 py-8 text-center text-sm text-muted">{t("empty")}</p>
            ) : (
              <ul>
                {items.map((notification) => {
                  const isReport = notification.type === "delivery_report";
                  const failed =
                    isReport && notification.deliveryStatus === "not_delivered";
                  const Icon = isReport
                    ? failed
                      ? FiAlertTriangle
                      : FiTruck
                    : FiShoppingBag;

                  return (
                    <li key={notification._id}>
                      <button
                        type="button"
                        onClick={() => handleItemClick(notification)}
                        className={`flex w-full items-start gap-3 border-b border-border px-4 py-3 text-start transition hover:bg-bg ${
                          notification.read ? "" : "bg-primary/5"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border ${
                            failed
                              ? "border-red-300 bg-red-50 text-red-700"
                              : "border-primary/30 bg-primary/10 text-secondary"
                          }`}
                        >
                          <Icon size={14} />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-text">
                            {isReport
                              ? t(`deliveryReport.${notification.deliveryStatus}`, {
                                  orderNumber: notification.orderNumber,
                                })
                              : t("newOrder", {
                                  orderNumber: notification.orderNumber,
                                })}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {isReport
                              ? notification.note ||
                                t("deliveryReport.from", {
                                  store: notification.storeName || "—",
                                })
                              : t("orderSummary", {
                                  count: notification.itemsCount,
                                  total: notification.total,
                                })}
                          </span>
                          <span className="mt-1 block text-[11px] text-muted">
                            {formatTime(notification.createdAt)}
                          </span>
                        </span>

                        {!notification.read && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {loading && (
              <p className="px-4 py-3 text-center text-xs text-muted">{t("loading")}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
