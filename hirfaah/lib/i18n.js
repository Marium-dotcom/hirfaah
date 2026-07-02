/**
 * Returns the Arabic field value when locale is "ar" and it exists,
 * otherwise falls back to the default (English) field.
 *
 * Usage: loc(product, "name", locale)  →  product.nameAr || product.name
 */
export function loc(obj, field, locale) {
  if (!obj) return "";
  if (locale === "ar") {
    const arField = field + "Ar";
    if (obj[arField]) return obj[arField];
  }
  return obj[field] ?? "";
}
