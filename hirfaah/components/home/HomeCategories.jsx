"use client";

import { useEffect, useMemo, useState } from "react";
import { getCategories } from "@/lib/api/categories";
import CategoryCard from "@/components/shared/CategoryCard";
import { useTranslations } from "next-intl";

export default function HomeCategories() {
  const t = useTranslations("categories");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();

        setCategories(data.categories || []);
      } catch (err) {
        setError(err.message || "Something went wrong while fetching categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const rootCategories = useMemo(() => {
    return categories.filter((category) => !category.parent && category.isActive);
  }, [categories]);

  const childCountMap = useMemo(() => {
    const map = {};

    categories.forEach((category) => {
      if (category.parent?._id) {
        map[category.parent._id] = (map[category.parent._id] || 0) + 1;
      } else if (typeof category.parent === "string") {
        map[category.parent] = (map[category.parent] || 0) + 1;
      }
    });

    return map;
  }, [categories]);

  if (loading) {
    return (
      <section className="bg-bg py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
            <p className="mt-2 text-sm text-muted">{t("loading")}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="overflow-hidden border border-border bg-white">
                <div className="h-40 w-full animate-pulse bg-primary/10" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-32 animate-pulse bg-primary/20" />
                  <div className="h-3 w-24 animate-pulse bg-primary/10" />
                  <div className="h-3 w-20 animate-pulse bg-primary/10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-bg py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="categories" className="bg-bg py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
          <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
        </div>

        {rootCategories.length === 0 ? (
          <div className="border border-border bg-white px-4 py-6 text-sm text-muted">
            {t("empty")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {rootCategories.map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
                childCount={childCountMap[category._id] || 0}
                subcategories={[]}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

