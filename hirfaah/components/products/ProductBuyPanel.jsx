"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/context/CartContext";
import { loc } from "@/lib/i18n";
import ProductOptions from "./ProductOptions";
import ProductActions from "./ProductActions";

// Owns the option picks for a product and hands them to the cart. Every
// group has to be answered before the product can be added -- an order line
// that just says "ceramic mug" leaves the vendor guessing which colour to
// pack, and the choice is only recoverable at this point in the flow.
export default function ProductBuyPanel({ product, inStock }) {
  const t = useTranslations("productDetails.options");
  const locale = useLocale();
  const { addToCart, buyNow } = useCart();

  const options = product.options || [];
  const [selected, setSelected] = useState({});
  const [error, setError] = useState("");

  const missing = options.filter((_, index) => selected[index] === undefined);

  const selectedOptions = options
    .map((group, groupIndex) => {
      const valueIndex = selected[groupIndex];
      if (valueIndex === undefined) return null;

      const value = group.values[valueIndex];
      return {
        name: group.name,
        nameAr: group.nameAr || "",
        value: value.value,
        valueAr: value.valueAr || "",
      };
    })
    .filter(Boolean);

  const handleSelect = (groupIndex, valueIndex) => {
    setSelected((prev) => ({ ...prev, [groupIndex]: valueIndex }));
    setError("");
  };

  const run = (action) => () => {
    if (missing.length > 0) {
      setError(
        t("required", {
          options: missing.map((g) => loc(g, "name", locale)).join("، "),
        })
      );
      return;
    }

    setError("");
    action(product, selectedOptions);
  };

  return (
    <>
      <ProductOptions
        options={options}
        selected={selected}
        onSelect={handleSelect}
      />

      {options.length > 0 && (
        <p className="mt-3 text-xs text-muted">{t("hint")}</p>
      )}

      {error && (
        <p className="mt-3 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <ProductActions
        inStock={inStock}
        onAddToCart={run(addToCart)}
        onBuyNow={run(buyNow)}
      />
    </>
  );
}
