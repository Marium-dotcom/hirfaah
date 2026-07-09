"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { FaStar, FaRegStar } from "react-icons/fa";
import { getOrderForReview, submitReviews } from "@/lib/api/reviews";
import { loc } from "@/lib/i18n";

export default function ReviewForm() {
  const t = useTranslations("reviewPage");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [items, setItems] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!token) {
      setError(t("errors.invalidLink"));
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchOrder = async () => {
      try {
        const data = await getOrderForReview(token);
        if (cancelled) return;
        setOrderNumber(data.orderNumber || "");
        setItems(data.items || []);
      } catch (err) {
        if (!cancelled) setError(err.message || t("errors.invalidLink"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchOrder();

    return () => {
      cancelled = true;
    };
  }, [token, t]);

  const pendingItems = items.filter((item) => !item.reviewed);

  const setRating = (product, rating) =>
    setDrafts((prev) => ({
      ...prev,
      [product]: { ...prev[product], rating },
    }));

  const setComment = (product, comment) =>
    setDrafts((prev) => ({
      ...prev,
      [product]: { ...prev[product], comment },
    }));

  const ratedReviews = pendingItems
    .map((item) => ({ product: item.product, ...drafts[item.product] }))
    .filter((entry) => entry.rating >= 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (ratedReviews.length === 0) {
      setError(t("errors.rateAtLeastOne"));
      return;
    }

    setSubmitting(true);
    try {
      await submitReviews(
        token,
        ratedReviews.map(({ product, rating, comment }) => ({
          product,
          rating,
          comment: comment || "",
        }))
      );
      setSubmitted(true);
    } catch (err) {
      setError(err.message || t("errors.submitFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl border border-border bg-white p-6">
        <p className="text-sm text-muted">{t("loading")}</p>
      </div>
    );
  }

  if (error && items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl border border-border bg-white p-6">
        <h1 className="text-2xl font-semibold text-text">{t("invalidTitle")}</h1>
        <p className="mt-2 text-sm text-muted">{error}</p>
        <Link
          href="/"
          className="mt-6 inline-block border border-border px-4 py-2 text-sm font-medium text-text transition hover:border-primary"
        >
          {t("backToHome")}
        </Link>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl border border-border bg-white p-6 text-center">
        <h1 className="text-2xl font-semibold text-text">{t("thanksTitle")}</h1>
        <p className="mt-2 text-sm text-muted">{t("thanksDescription")}</p>
        <Link
          href="/"
          className="mt-6 inline-block border border-border px-4 py-2 text-sm font-medium text-text transition hover:border-primary"
        >
          {t("backToHome")}
        </Link>
      </div>
    );
  }

  if (pendingItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl border border-border bg-white p-6 text-center">
        <h1 className="text-2xl font-semibold text-text">{t("alreadyTitle")}</h1>
        <p className="mt-2 text-sm text-muted">{t("alreadyDescription")}</p>
        <Link
          href="/"
          className="mt-6 inline-block border border-border px-4 py-2 text-sm font-medium text-text transition hover:border-primary"
        >
          {t("backToHome")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-text">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted">
          {t("subtitle", { orderNumber })}
        </p>
      </div>

      {error && (
        <p className="mb-4 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {pendingItems.map((item) => {
          const draft = drafts[item.product] || {};

          return (
            <div key={item.product} className="border border-border bg-white p-5">
              <div className="flex items-center gap-4">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt={loc(item, "name", locale)}
                    className="h-14 w-14 border border-border object-cover"
                  />
                ) : (
                  <div className="h-14 w-14 border border-border bg-bg" />
                )}
                <p className="text-sm font-medium text-text">
                  {loc(item, "name", locale)}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-1" dir="ltr">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(item.product, star)}
                    aria-label={t("starLabel", { star })}
                    className="p-1 text-xl text-primary transition hover:scale-110"
                  >
                    {star <= (draft.rating || 0) ? <FaStar /> : <FaRegStar />}
                  </button>
                ))}
              </div>

              <textarea
                value={draft.comment || ""}
                onChange={(e) => setComment(item.product, e.target.value)}
                placeholder={t("commentPlaceholder")}
                rows={3}
                maxLength={2000}
                className="mt-3 w-full border border-border px-3 py-2 text-sm text-text outline-none transition focus:border-primary"
              />
            </div>
          );
        })}

        <button
          type="submit"
          disabled={submitting || ratedReviews.length === 0}
          className="w-full bg-primary px-4 py-3 text-sm font-semibold text-text transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? t("submitting") : t("submit")}
        </button>

        <p className="text-center text-xs text-muted">{t("moderationNote")}</p>
      </form>
    </div>
  );
}
