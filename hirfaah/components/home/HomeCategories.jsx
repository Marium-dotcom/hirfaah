"use client";

import { useEffect, useMemo, useState } from "react";
import { FiGrid, FiArrowRight } from "react-icons/fi";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function HomeCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/categories`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch categories");
        }

        setCategories(data.categories || []);
      } catch (err) {
        setError(err.message || "Something went wrong");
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
            <h2 className="text-2xl font-semibold text-text">Shop by category</h2>
            <p className="mt-2 text-sm text-muted">Loading categories...</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="border border-border bg-white p-5"
              >
                <div className="h-5 w-32 bg-primary/20" />
                <div className="mt-3 h-4 w-24 bg-primary/10" />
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
          <div className="border border-red-300 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-bg py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-text">Shop by category</h2>
            <p className="mt-2 text-sm text-muted">
              Browse the main categories available in the store.
            </p>
          </div>
        </div>

        {rootCategories.length === 0 ? (
          <div className="border border-border bg-white p-6 text-sm text-muted">
            No categories found.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {rootCategories.map((category) => (
              <Link
                key={category._id}
                href={`/categories/${category.slug}`}
                className="group border border-border bg-white p-5 transition hover:border-primary"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center border border-border bg-primary/10 text-text">
                  <FiGrid size={20} />
                </div>

                <h3 className="text-lg font-semibold text-text">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm text-muted">
                  {childCountMap[category._id] || 0} subcategories
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm font-medium text-text">
                  <span>Explore</span>
                  <FiArrowRight
                    size={16}
                    className="transition group-hover:translate-x-1"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}