import Link from "next/link";
import { FiHome, FiPackage, FiTag } from "react-icons/fi";
import { getLocale, getTranslations } from "next-intl/server";
import { getProductBySlug } from "@/lib/api/products";
import ProductGallery from "@/components/products/ProductGallery";
import ProductBuyPanel from "@/components/products/ProductBuyPanel";
import ProductReviews from "@/components/products/ProductReviews";
import RatingStars from "@/components/products/RatingStars";
import { loc } from "@/lib/i18n";

export default async function ProductDetailsPage({ params }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = await getTranslations("productDetails");
  const product = await getProductBySlug(slug, { cache: "no-store" });

  if (!product) {
    return (
      <main className="min-h-screen bg-bg px-4 py-10">
        <div className="mx-auto max-w-5xl border border-border bg-white p-6">
          <h1 className="text-2xl font-semibold text-text">
            {t("notFound.title")}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {t("notFound.description")}
          </p>
        </div>
      </main>
    );
  }

  const productName = loc(product, "name", locale);
  const shortDescription = loc(product, "shortDescription", locale);
  const description = loc(product, "description", locale);
  const categoryName = loc(product.category, "name", locale);
  const storeName = loc(product.store, "name", locale);
  const hasDiscount = product.compareAtPrice > product.price;
  const inStock = product.stock > 0;

  return (
    <main className="min-h-screen bg-bg px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <nav className="mb-6 flex items-center gap-2 text-xs text-muted">
          <Link href="/" className="hover:text-text">
            {t("breadcrumb.home")}
          </Link>
          {product.category?.slug && (
            <>
              <span>/</span>
              <Link
                href={`/categories/${product.category.slug}`}
                className="hover:text-text"
              >
                {categoryName}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-text">{productName}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 border border-border bg-white p-6 lg:grid-cols-2">
          <ProductGallery images={product.images || []} name={productName} />

          <div>
            {product.brand && (
              <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                {product.brand}
              </p>
            )}

            <h1 className="mt-2 text-3xl font-semibold text-text">
              {productName}
            </h1>

            {product.totalReviews > 0 && (
              <div className="mt-2 flex items-center gap-2 text-sm text-muted">
                <RatingStars rating={product.averageRating || 0} />
                <span>
                  {t("reviews.summary", {
                    rating: (product.averageRating || 0).toFixed(1),
                    count: product.totalReviews,
                  })}
                </span>
              </div>
            )}

            {shortDescription && (
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {shortDescription}
              </p>
            )}

            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-text">
                {product.price} {t("currency.egp")}
              </span>
              {hasDiscount && (
                <span className="text-sm text-muted line-through">
                  {product.compareAtPrice} {t("currency.egp")}
                </span>
              )}
            </div>

            <p
              className={`mt-3 text-sm font-medium ${
                inStock ? "text-secondary" : "text-red-600"
              }`}
            >
              {inStock
                ? t("stock.inStock", { stock: product.stock })
                : t("stock.outOfStock")}
            </p>

            <ProductBuyPanel product={product} inStock={inStock} />

            {product.store?.slug && (
              <Link
                href={`/stores/${product.store.slug}`}
                className="mt-6 flex items-center gap-3 border border-border p-3 transition hover:border-primary"
              >
                <div className="flex h-10 w-10 items-center justify-center border border-border bg-primary/10">
                  <FiHome size={18} className="text-secondary" />
                </div>
                <div>
                  <p className="text-xs text-muted">{t("soldBy")}</p>
                  <p className="text-sm font-medium text-text">
                    {storeName}
                  </p>
                </div>
              </Link>
            )}

            {product.tags?.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <FiTag size={14} className="text-muted" />
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-border px-2 py-1 text-xs text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {product.sku && (
              <p className="mt-4 flex items-center gap-2 text-xs text-muted">
                <FiPackage size={14} />
                {t("sku")}: {product.sku}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 border border-border bg-white p-6">
          <h2 className="text-lg font-semibold text-text">
            {t("description")}
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
            {description}
          </p>
        </div>

        <ProductReviews product={product} />
      </div>
    </main>
  );
}
