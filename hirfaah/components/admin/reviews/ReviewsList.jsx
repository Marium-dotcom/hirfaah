"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FaStar, FaRegStar } from "react-icons/fa";
import { getAdminReviews, updateReviewStatus } from "@/lib/api/reviews";
import { loc } from "@/lib/i18n";

const PAGE_SIZE = 20;

const statusFilters = ["pending", "approved", "rejected", "all"];

const statusStyles = {
  pending: "border-amber-300 bg-amber-50 text-amber-700",
  approved: "border-green-300 bg-green-50 text-green-700",
  rejected: "border-red-300 bg-red-50 text-red-700",
};

export default function ReviewsList() {
  const t = useTranslations("adminDashboard.reviews");
  const locale = useLocale();
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchReviews = async () => {
      setLoading(true);

      try {
        const data = await getAdminReviews({
          status: filter === "all" ? "" : filter,
          page,
          limit: PAGE_SIZE,
        });
        if (cancelled) return;
        setReviews(data.reviews || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
        setError("");
      } catch (err) {
        if (!cancelled) setError(err.message || t("errors.fetchFailed"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [filter, page, t]);

  const handleModerate = async (reviewId, status) => {
    setPendingId(reviewId);
    setMessage("");
    setError("");

    try {
      await updateReviewStatus(reviewId, status);
      setReviews((prev) =>
        prev.map((review) =>
          review._id === reviewId ? { ...review, status } : review
        )
      );
      setMessage(status === "approved" ? t("approvedMessage") : t("rejectedMessage"));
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

  return (
    <div className="w-full border border-border bg-bg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
        <p className="mt-2 text-sm text-muted">
          {t("subtitle", { total: formatNumber(total) })}
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {statusFilters.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => {
              setFilter(status);
              setPage(1);
            }}
            className={`border px-3 py-1.5 text-xs font-medium transition ${
              filter === status
                ? "border-primary bg-primary/10 text-text"
                : "border-border bg-white text-muted hover:border-primary hover:text-text"
            }`}
          >
            {t(`filters.${status}`)}
          </button>
        ))}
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
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted">{t("empty")}</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review._id} className="border border-border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {review.product?.images?.[0]?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={review.product.images[0].url}
                      alt={loc(review.product, "name", locale)}
                      className="h-14 w-14 border border-border object-cover"
                    />
                  ) : (
                    <div className="h-14 w-14 border border-border bg-bg" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-text">
                      {loc(review.product, "name", locale) || t("deletedProduct")}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {loc(review.store, "name", locale)}
                    </p>
                    <div className="mt-1 flex items-center gap-1 text-primary" dir="ltr">
                      {[1, 2, 3, 4, 5].map((star) =>
                        star <= review.rating ? (
                          <FaStar key={star} size={12} />
                        ) : (
                          <FaRegStar key={star} size={12} />
                        )
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-block border px-2 py-0.5 text-xs font-medium ${
                    statusStyles[review.status] || "border-border bg-bg text-muted"
                  }`}
                >
                  {t(`status.${review.status}`)}
                </span>
              </div>

              {review.comment && (
                <p className="mt-3 whitespace-pre-line border-l-2 border-border pl-3 text-sm leading-relaxed text-muted">
                  {review.comment}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">
                  {review.customerName} · {formatDate(review.createdAt)}
                </p>

                <div className="flex gap-2">
                  {review.status !== "approved" && (
                    <button
                      type="button"
                      disabled={pendingId === review._id}
                      onClick={() => handleModerate(review._id, "approved")}
                      className="border border-green-300 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {t("approve")}
                    </button>
                  )}
                  {review.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={pendingId === review._id}
                      onClick={() => handleModerate(review._id, "rejected")}
                      className="border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {t("reject")}
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!loading && pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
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
            onClick={() => setPage((prev) => Math.min(prev + 1, pages))}
            className="border border-border bg-white px-4 py-2 text-sm font-medium text-text transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:text-muted/50 disabled:hover:border-border"
          >
            {t("pagination.next")}
          </button>
        </nav>
      )}
    </div>
  );
}
