"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { getFeaturedStores } from "@/lib/api/stores";
import StoreCard from "@/components/shared/StoreCard";
import { useTranslations } from "next-intl";

export default function FeaturedStores() {
  const t = useTranslations("featuredStores");
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getFeaturedStores()
      .then((data) => setStores(data?.stores || []))
      .catch((err) => setError(err.message || "Failed to load stores"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="bg-bg py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
            <p className="mt-2 text-sm text-muted">{t("loading")}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="overflow-hidden border border-border bg-white">
                <div className="h-32 w-full animate-pulse bg-primary/10" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-32 animate-pulse bg-primary/20" />
                  <div className="h-3 w-24 animate-pulse bg-primary/10" />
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
          <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        </div>
      </section>
    );
  }

  if (stores.length === 0) return null;

  return (
    <section className="bg-bg py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
            <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
          </div>
          <Link
            href="/stores"
            className="flex items-center gap-1 text-sm font-medium text-primary transition hover:opacity-80"
          >
            {t("cta")}
            <FiArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stores.slice(0, 4).map((store) => (
            <StoreCard key={store._id} store={store} />
          ))}
        </div>
      </div>
    </section>
  );
}

