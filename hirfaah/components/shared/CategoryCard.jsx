"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { FiGrid } from "react-icons/fi";
import { useLocale, useTranslations } from "next-intl";
import { loc } from "@/lib/i18n";

export default function CategoryCard({ category, childCount = 0, subcategories = [] }) {
  const locale = useLocale();
  const t = useTranslations("categoryCard");
  const [imgError, setImgError] = useState(false);

  const name = loc(category, "name", locale);

  const subtitle =
    loc(category, "description", locale) ||
    (subcategories.length > 0
      ? subcategories
          .slice(0, 2)
          .map((s) => loc(s, "name", locale))
          .join(", ")
      : childCount > 0
        ? t("subcategoryCount", { count: childCount })
        : null);

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex flex-col gap-1.5 sm:gap-3"
    >
      {/* Image */}
      <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg sm:rounded-xl bg-primary/10">
        {category.image && !imgError ? (
          <Image
            src={category.image}
            alt={name}
            fill
            sizes="25vw"
            onError={() => setImgError(true)}
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiGrid className="h-5 w-5 sm:h-9 sm:w-9 text-text/20" />
          </div>
        )}
      </div>

      {/* Text */}
      <div className="px-0.5 sm:px-1">
        <p className="truncate text-xs sm:text-sm font-semibold text-text group-hover:text-primary transition-colors">
          {name}
        </p>
        {subtitle && (
          <p className="mt-0.5 hidden text-xs text-muted line-clamp-1 sm:block">
            {subtitle}
          </p>
        )}
      </div>
    </Link>
  );
}
