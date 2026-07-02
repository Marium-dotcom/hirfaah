"use client";

import { FiShoppingCart, FiZap } from "react-icons/fi";
import { useTranslations } from "next-intl";
import { useCart } from "@/context/CartContext";

export default function ProductActions({ product, inStock }) {
  const t = useTranslations("productDetails");
  const { addToCart, buyNow } = useCart();

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() => addToCart(product)}
        disabled={!inStock}
        className="flex flex-1 items-center justify-center gap-2 border border-primary py-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:border-border disabled:text-muted disabled:hover:bg-transparent"
      >
        <FiShoppingCart size={16} />
        {t("addToCart")}
      </button>

      <button
        type="button"
        onClick={() => buyNow(product)}
        disabled={!inStock}
        className="flex flex-1 items-center justify-center gap-2 bg-primary py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-border disabled:text-muted"
      >
        <FiZap size={16} />
        {t("buyNow")}
      </button>
    </div>
  );
}
