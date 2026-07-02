"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { FiGrid } from "react-icons/fi";
import { useLocale, useTranslations } from "next-intl";
import { loc } from "@/lib/i18n";

const INITIAL_SHOW = 6;

function SubcategoryItem({ category }) {
  const locale = useLocale();
  const [imgError, setImgError] = useState(false);
  const name = loc(category, "name", locale);

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex flex-col gap-2"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-primary/10">
        {category.image && !imgError ? (
          <Image
            src={category.image}
            alt={name}
            fill
            sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, 17vw"
            onError={() => setImgError(true)}
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiGrid size={24} className="text-text/20" />
          </div>
        )}
      </div>
      <span className="text-sm font-semibold text-text group-hover:text-primary transition-colors leading-tight">
        {name}
      </span>
    </Link>
  );
}

export default function SubcategoryStrip({ subcategories }) {
  const t = useTranslations("categoryDetails.subcategories");
  const [showAll, setShowAll] = useState(false);
  if (!subcategories.length) return null;

  const visible = showAll ? subcategories : subcategories.slice(0, INITIAL_SHOW);
  const hidden = subcategories.length - INITIAL_SHOW;

  return (
    <section>
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
        {visible.map((sub) => (
          <SubcategoryItem key={sub._id} category={sub} />
        ))}
      </div>

      {!showAll && hidden > 0 && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-full border border-border bg-bg px-6 py-2.5 text-sm font-semibold text-text transition hover:border-primary hover:text-primary"
          >
            {t("showMore", { count: hidden })}
          </button>
        </div>
      )}
    </section>
  );
}
