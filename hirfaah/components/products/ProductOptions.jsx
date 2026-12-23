"use client";

import { useLocale } from "next-intl";
import { loc } from "@/lib/i18n";

// Attribute groups (Size, Color, ...) the customer picks from. Selection is
// tracked by index rather than by the visible label, so the canonical
// English value is what travels to the order -- the server matches picks
// against the product's stored options, which an Arabic label wouldn't hit.
export default function ProductOptions({ options, selected, onSelect }) {
  const locale = useLocale();

  if (!options?.length) return null;

  return (
    <div className="mt-6 space-y-4">
      {options.map((group, groupIndex) => {
        const activeIndex = selected[groupIndex];

        return (
          <div key={groupIndex}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              {loc(group, "name", locale)}
              {activeIndex !== undefined && (
                <span className="ms-1.5 normal-case text-text">
                  — {loc(group.values[activeIndex], "value", locale)}
                </span>
              )}
            </p>

            <div className="flex flex-wrap gap-2">
              {group.values.map((value, valueIndex) => {
                const isActive = activeIndex === valueIndex;

                return (
                  <button
                    key={valueIndex}
                    type="button"
                    onClick={() => onSelect(groupIndex, valueIndex)}
                    aria-pressed={isActive}
                    className={`border px-3 py-1.5 text-sm transition ${
                      isActive
                        ? "border-primary bg-primary text-white"
                        : "border-border text-text hover:border-primary"
                    }`}
                  >
                    {loc(value, "value", locale)}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
