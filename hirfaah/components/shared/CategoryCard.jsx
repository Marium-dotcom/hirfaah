"use client";

import Link from "next/link";
import { useState } from "react";
import { FiGrid } from "react-icons/fi";

export default function CategoryCard({ category, childCount = 0, subcategories = [] }) {
  const [imgError, setImgError] = useState(false);

  const subtitle =
    category.description ||
    (subcategories.length > 0
      ? subcategories
          .slice(0, 2)
          .map((s) => s.name)
          .join(", ")
      : childCount > 0
        ? `${childCount} subcategor${childCount === 1 ? "y" : "ies"}`
        : null);

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex flex-col gap-3"
    >
      {/* Image */}
      <div className="aspect-3/4 w-full overflow-hidden rounded-xl bg-primary/10">
        {category.image && !imgError ? (
          <img
            src={category.image}
            alt={category.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiGrid size={36} className="text-text/20" />
          </div>
        )}
      </div>

      {/* Text */}
      <div className="px-1">
        <p className="text-sm font-semibold text-text group-hover:text-primary transition-colors">
          {category.name}
        </p>
        {subtitle && (
          <p className="mt-0.5 text-xs text-muted line-clamp-1">{subtitle}</p>
        )}
      </div>
    </Link>
  );
}
