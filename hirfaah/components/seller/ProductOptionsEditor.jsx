"use client";

import { useTranslations } from "next-intl";
import { FiPlus, FiTrash2 } from "react-icons/fi";

const inputClass =
  "w-full rounded-lg border border-border px-3 py-2 text-sm text-text outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20";

// Free-form attribute groups (Size, Color, Material, ...) a seller can
// attach to a product. Purely descriptive on the storefront -- nothing here
// carries its own price or stock, so the editor never asks for those.
export default function ProductOptionsEditor({ options, onChange }) {
  const t = useTranslations("sellerProductForm.options");

  const updateGroup = (index, patch) => {
    onChange(
      options.map((group, i) => (i === index ? { ...group, ...patch } : group))
    );
  };

  const addGroup = () => {
    onChange([...options, { name: "", nameAr: "", values: [{ value: "", valueAr: "" }] }]);
  };

  const removeGroup = (index) => {
    onChange(options.filter((_, i) => i !== index));
  };

  const updateValue = (groupIndex, valueIndex, patch) => {
    updateGroup(groupIndex, {
      values: options[groupIndex].values.map((v, i) =>
        i === valueIndex ? { ...v, ...patch } : v
      ),
    });
  };

  const addValue = (groupIndex) => {
    updateGroup(groupIndex, {
      values: [...options[groupIndex].values, { value: "", valueAr: "" }],
    });
  };

  const removeValue = (groupIndex, valueIndex) => {
    updateGroup(groupIndex, {
      values: options[groupIndex].values.filter((_, i) => i !== valueIndex),
    });
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">{t("hint")}</p>

      {options.map((group, groupIndex) => (
        <div key={groupIndex} className="rounded-lg border border-border bg-white p-4">
          <div className="flex items-start gap-3">
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                value={group.name}
                onChange={(e) => updateGroup(groupIndex, { name: e.target.value })}
                placeholder={t("namePlaceholder")}
                className={inputClass}
              />
              <input
                value={group.nameAr}
                dir="rtl"
                onChange={(e) => updateGroup(groupIndex, { nameAr: e.target.value })}
                placeholder={t("nameArPlaceholder")}
                className={inputClass}
              />
            </div>

            <button
              type="button"
              onClick={() => removeGroup(groupIndex)}
              title={t("removeOption")}
              className="mt-1 shrink-0 text-muted transition hover:text-red-600"
            >
              <FiTrash2 size={16} />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {group.values.map((value, valueIndex) => (
              <div key={valueIndex} className="flex items-center gap-2">
                <input
                  value={value.value}
                  onChange={(e) =>
                    updateValue(groupIndex, valueIndex, { value: e.target.value })
                  }
                  placeholder={t("valuePlaceholder")}
                  className={`${inputClass} flex-1`}
                />
                <input
                  value={value.valueAr}
                  dir="rtl"
                  onChange={(e) =>
                    updateValue(groupIndex, valueIndex, { valueAr: e.target.value })
                  }
                  placeholder={t("valueArPlaceholder")}
                  className={`${inputClass} flex-1`}
                />
                <button
                  type="button"
                  onClick={() => removeValue(groupIndex, valueIndex)}
                  disabled={group.values.length <= 1}
                  title={t("removeValue")}
                  className="shrink-0 text-muted transition hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <FiTrash2 size={14} />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addValue(groupIndex)}
              className="flex items-center gap-1 text-xs font-medium text-secondary transition hover:text-primary"
            >
              <FiPlus size={12} />
              {t("addValue")}
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addGroup}
        className="flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-2.5 text-sm font-medium text-muted transition hover:border-primary hover:text-primary"
      >
        <FiPlus size={14} />
        {t("addOption")}
      </button>
    </div>
  );
}
