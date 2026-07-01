"use client";

import Link from "next/link";
import { useState } from "react";
import { FiGrid } from "react-icons/fi";

function SubcategoryItem({ category }) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex w-28 shrink-0 flex-col items-center gap-2 text-center"
    >
      <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-border bg-primary/10 transition group-hover:border-primary">
        {category.image && !imgError ? (
          <img
            src={category.image}
            alt={category.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiGrid size={22} className="text-text/30" />
          </div>
        )}
      </div>
      <span className="text-xs font-medium leading-tight text-muted group-hover:text-text line-clamp-2">
        {category.name}
      </span>
    </Link>
  );
}

export default function SubcategoryStrip({ subcategories }) {
  if (!subcategories.length) return null;

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-text">Shop by type</h2>
      <div className="flex gap-6 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {subcategories.map((sub) => (
          <SubcategoryItem key={sub._id} category={sub} />
        ))}
      </div>
    </section>
  );
}
