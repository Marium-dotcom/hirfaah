"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { FiHome, FiMapPin, FiStar } from "react-icons/fi";
import { useLocale, useTranslations } from "next-intl";
import { loc } from "@/lib/i18n";

export default function StoreCard({ store }) {
  const locale = useLocale();
  const t = useTranslations("stores");
  const tDetails = useTranslations("storeDetails");
  const [bannerError, setBannerError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const city = store.address?.city;
  const country =
    store.address?.country === "Egypt"
      ? tDetails("address.egypt")
      : store.address?.country || tDetails("address.egypt");
  const location = city ? `${city}, ${country}` : country;
  const name = loc(store, "name", locale);
  const description = loc(store, "description", locale);

  return (
    <Link
      href={`/stores/${store.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white transition hover:shadow-md"
    >
      {/* Banner */}
      <div className="relative aspect-video w-full overflow-hidden bg-primary/10">
        {store.banner?.url && !bannerError ? (
          <Image
            src={store.banner.url}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setBannerError(true)}
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiHome size={32} className="text-text/20" />
          </div>
        )}

        {store.isFeatured && (
          <span className="absolute left-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {t("featured")}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col px-3 py-3">
        <div className="flex items-center gap-2.5">
          {/* Logo */}
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-primary/10">
            {store.logo?.url && !logoError ? (
              <Image
                src={store.logo.url}
                alt={tDetails("logoAlt", { storeName: name })}
                width={36}
                height={36}
                onError={() => setLogoError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <FiHome size={14} className="text-text/40" />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-text transition-colors group-hover:text-primary">
              {name}
            </p>
            <p className="flex items-center gap-0.5 text-xs text-muted">
              <FiMapPin size={10} className="shrink-0" />
              {location}
            </p>
          </div>

          {store.totalReviews > 0 && (
            <div className="ml-auto flex shrink-0 items-center gap-0.5 text-xs text-muted">
              {store.averageRating?.toFixed(1)}
              <FiStar size={11} className="fill-primary stroke-primary" />
            </div>
          )}
        </div>

        {description && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
    </Link>
  );
}
