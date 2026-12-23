"use client";

import Link from "next/link";
import {
  FiAlertCircle,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
  FiArrowLeft,
} from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { loc } from "@/lib/i18n";

export default function CartPage() {
  const { items, cartTotal, updateQty, removeFromCart, clearCart } = useCart();
  const t = useTranslations("cart");
  const locale = useLocale();

  const storeIds = new Set(items.map((item) => item.store?._id).filter(Boolean));
  const hasMultipleVendors = storeIds.size > 1;

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-bg px-4 py-16">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 border border-border bg-white p-12 text-center">
          <div className="flex h-20 w-20 items-center justify-center bg-primary/10">
            <FiShoppingBag size={36} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-text">
              {t("empty.title")}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {t("empty.description")}
            </p>
          </div>
          <Link
            href="/stores"
            className="border border-primary bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            {t("empty.cta")}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-text">
            {t("title")}
            <span className="ms-2 text-base font-normal text-muted">
              ({items.length} {t(items.length === 1 ? "item" : "items")})
            </span>
          </h1>
          <button
            onClick={clearCart}
            className="text-sm text-muted transition hover:text-red-500"
          >
            {t("clearAll")}
          </button>
        </div>

        {hasMultipleVendors && (
          <div className="mb-6 flex items-start gap-2 border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-text">
            <FiAlertCircle size={16} className="mt-0.5 shrink-0 text-primary" />
            <span>{t("multiVendorNotice")}</span>
          </div>
        )}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="flex-1 divide-y divide-border border border-border bg-white">
            {items.map((item) => (
              <CartItem
                key={item.cartKey}
                item={item}
                locale={locale}
                onUpdateQty={updateQty}
                onRemove={removeFromCart}
                currency={t("currency")}
              />
            ))}
          </div>

          <div className="w-full border border-border bg-white lg:w-80">
            <div className="border-b border-border px-6 py-4">
              <h2 className="text-base font-semibold text-text">
                {t("summary.title")}
              </h2>
            </div>

            <div className="space-y-3 px-6 py-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>{t("summary.subtotal")}</span>
                <span>{cartTotal.toFixed(2)} {t("currency")}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>{t("summary.shipping")}</span>
                <span className="text-secondary">{t("summary.shippingNote")}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-text">
                <span>{t("summary.total")}</span>
                <span>{cartTotal.toFixed(2)} {t("currency")}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 px-6 pb-6">
              <Link
                href="/checkout"
                className="block w-full bg-primary py-3 text-center text-sm font-semibold text-white transition hover:opacity-90"
              >
                {t("summary.checkout")}
              </Link>
              <Link
                href="/stores"
                className="flex items-center justify-center gap-2 border border-border py-3 text-sm font-medium text-text transition hover:border-primary hover:text-primary"
              >
                <FiArrowLeft size={14} />
                {t("summary.continueShopping")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function CartItem({ item, locale, onUpdateQty, onRemove, currency }) {
  const image = item.images?.[0]?.url;
  const displayName = loc(item, "name", locale);

  return (
    <div className="flex gap-4 p-4">
      <Link
        href={`/products/${item.slug}`}
        className="relative h-24 w-24 shrink-0 overflow-hidden bg-primary/10"
      >
        {image ? (
          <img
            src={image}
            alt={displayName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiShoppingBag size={24} className="text-text" />
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/products/${item.slug}`}
              className="truncate text-sm font-semibold text-text hover:text-primary"
            >
              {displayName}
            </Link>
            {item.selectedOptions?.length > 0 && (
              <p className="mt-0.5 text-xs text-muted">
                {item.selectedOptions
                  .map(
                    (option) =>
                      `${loc(option, "name", locale)}: ${loc(option, "value", locale)}`
                  )
                  .join(" · ")}
              </p>
            )}
          </div>
          <button
            onClick={() => onRemove(item.cartKey)}
            className="shrink-0 text-muted transition hover:text-red-500"
            aria-label="Remove item"
          >
            <FiTrash2 size={16} />
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center border border-border">
            <button
              onClick={() => onUpdateQty(item.cartKey, item.qty - 1)}
              className="flex h-8 w-8 items-center justify-center text-muted transition hover:bg-primary/10 hover:text-primary"
              aria-label="Decrease quantity"
            >
              <FiMinus size={12} />
            </button>
            <span className="w-8 text-center text-sm font-medium text-text">
              {item.qty}
            </span>
            <button
              onClick={() => onUpdateQty(item.cartKey, item.qty + 1)}
              disabled={item.qty >= item.stock}
              className="flex h-8 w-8 items-center justify-center text-muted transition hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Increase quantity"
            >
              <FiPlus size={12} />
            </button>
          </div>

          <p className="text-sm font-semibold text-secondary">
            {(item.price * item.qty).toFixed(2)} {currency}
          </p>
        </div>
      </div>
    </div>
  );
}
