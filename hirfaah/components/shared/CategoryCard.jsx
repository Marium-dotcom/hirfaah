"use client";

import Link from "next/link";
import { useState } from "react";
import { FiGrid, FiArrowRight } from "react-icons/fi";

export default function CategoryCard({ category, childCount = 0, subcategories = [] }) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex flex-col overflow-hidden border border-border bg-white transition hover:border-primary"
    >
      <div className="relative h-44 w-full overflow-hidden bg-primary/10">
        {category.image && !imgError ? (
          <img
            src={category.image}
            alt={category.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiGrid size={34} className="text-text/30" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-semibold text-text transition-colors group-hover:text-primary">
          {category.name}
        </h3>

        {childCount > 0 && (
          <p className="mt-1 text-xs text-muted">
            {childCount} subcategor{childCount === 1 ? "y" : "ies"}
          </p>
        )}

        {subcategories.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {subcategories.slice(0, 3).map((sub) => (
              <span
                key={sub._id}
                className="border border-border px-2 py-0.5 text-[11px] text-muted"
              >
                {sub.name}
              </span>
            ))}
            {subcategories.length > 3 && (
              <span className="border border-border px-2 py-0.5 text-[11px] text-muted">
                +{subcategories.length - 3} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center gap-2 pt-4 text-sm font-medium text-text">
          <span>Explore</span>
          <FiArrowRight
            size={15}
            className="transition duration-300 group-hover:translate-x-1"
          />
        </div>
      </div>
    </Link>
  );
}
