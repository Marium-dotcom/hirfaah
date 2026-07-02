"use client";

import Link from "next/link";
import { FiShoppingBag, FiShoppingCart, FiStar } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useLocale } from "next-intl";
import { loc } from "@/lib/i18n";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const locale = useLocale();
  const image = product.images?.[0]?.url;

  const hasDiscount =
    product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white transition hover:shadow-md">
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-square w-full overflow-hidden bg-primary/10">
          {image ? (
            <img
              src={image}
              alt={product.name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <FiShoppingBag size={32} className="text-text/20" />
            </div>
          )}

          {/* Discount badge */}
          {discountPct > 0 && (
            <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white">
              {discountPct}% off
            </span>
          )}
        </div>

        {/* Info */}
        <div className="px-3 pt-3 pb-1">
          {/* Name + rating */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-sm text-text leading-snug">
              {loc(product, "name", locale)}
            </h3>
            {product.averageRating > 0 && (
              <span className="flex shrink-0 items-center gap-0.5 text-xs text-muted">
                {product.averageRating.toFixed(1)}
                <FiStar size={11} className="fill-primary stroke-primary" />
              </span>
            )}
          </div>

          {/* Price row */}
          <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
            <span className="text-base font-bold text-primary">
              {product.price} EGP
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted line-through">
                {product.compareAtPrice} EGP
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Add to cart — always visible */}
      <div className="mt-auto px-3 pb-3 pt-1">
        <button
          onClick={() => addToCart(product)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-primary py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
        >
          <FiShoppingCart size={13} />
          {locale === "ar" ? "أضف للسلة" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
