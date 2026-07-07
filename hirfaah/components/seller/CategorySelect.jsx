"use client";

import { useLocale, useTranslations } from "next-intl";
import { loc } from "@/lib/i18n";

const inputClass =
  "w-full rounded-lg border border-border bg-white px-4 py-3 text-sm text-text outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20";

const labelClass = "mb-2 block text-sm font-medium text-text";

const parentIdOf = (category) => {
  const parent = category.parent?._id ?? category.parent;
  return parent ? String(parent) : null;
};

// Cascading category picker: a main-category select, plus a subcategory
// select shown only when the chosen main category has children. `value` is
// the final category id (a subcategory id, or the main category id when no
// subcategory is chosen).
export default function CategorySelect({ categories, loading, value, onChange }) {
  const t = useTranslations("sellerProductForm");
  const locale = useLocale();

  const mainCategories = categories.filter((c) => !parentIdOf(c));
  const selected = categories.find((c) => String(c._id) === String(value));
  const selectedParentId = selected ? parentIdOf(selected) : null;
  const mainId = selected ? (selectedParentId ?? String(selected._id)) : "";
  const subId = selectedParentId ? String(selected._id) : "";
  const subcategories = mainId
    ? categories.filter((c) => parentIdOf(c) === mainId)
    : [];

  return (
    <>
      <div>
        <label className={labelClass}>{t("fields.category")}</label>
        <select
          name="category"
          value={mainId}
          onChange={(e) => onChange(e.target.value)}
          required
          className={inputClass}
        >
          <option value="">
            {loading ? t("fields.categoryLoading") : t("fields.categorySelect")}
          </option>
          {mainCategories.map((category) => (
            <option key={category._id} value={category._id}>
              {loc(category, "name", locale)}
            </option>
          ))}
        </select>
      </div>

      {subcategories.length > 0 && (
        <div>
          <label className={labelClass}>{t("fields.subcategory")}</label>
          <select
            name="subcategory"
            value={subId}
            onChange={(e) => onChange(e.target.value || mainId)}
            className={inputClass}
          >
            <option value="">{t("fields.subcategorySelect")}</option>
            {subcategories.map((category) => (
              <option key={category._id} value={category._id}>
                {loc(category, "name", locale)}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
}
