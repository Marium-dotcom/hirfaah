import { getLocale, getTranslations } from "next-intl/server";
import { getProductReviews } from "@/lib/api/reviews";
import RatingStars from "@/components/products/RatingStars";

export default async function ProductReviews({ product }) {
  const locale = await getLocale();
  const t = await getTranslations("productDetails.reviews");

  let reviews = [];
  let total = 0;
  try {
    const data = await getProductReviews(product._id, {
      limit: 10,
      cache: "no-store",
    });
    reviews = data?.reviews || [];
    total = data?.total || 0;
  } catch {
    // Reviews are non-critical; render the empty state if the API is down
  }

  const formatDate = (value) =>
    new Date(value).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <div className="mt-6 border border-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-text">{t("title")}</h2>
        {total > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted">
            <RatingStars rating={product.averageRating || 0} />
            <span>
              {t("summary", {
                rating: (product.averageRating || 0).toFixed(1),
                count: total,
              })}
            </span>
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t("empty")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {reviews.map((review) => (
            <li key={review._id} className="py-4">
              <div className="flex flex-wrap items-center gap-3">
                <RatingStars rating={review.rating} size={12} />
                <span className="text-sm font-medium text-text">
                  {review.customerName}
                </span>
                <span className="border border-secondary/40 bg-secondary/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-secondary">
                  {t("verified")}
                </span>
                <span className="text-xs text-muted">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              {review.comment && (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
                  {review.comment}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {total > reviews.length && (
        <p className="mt-2 text-xs text-muted">
          {t("showing", { shown: reviews.length, total })}
        </p>
      )}
    </div>
  );
}
