"use client";

import Link from "next/link";
import { useState } from "react";
import { FiHome, FiMapPin, FiStar } from "react-icons/fi";

export default function StoreCard({ store }) {
  const [bannerError, setBannerError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const city = store.address?.city;
  const country = store.address?.country || "Egypt";
  const location = city ? `${city}, ${country}` : country;

  return (
    <Link
      href={`/stores/${store.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white transition hover:shadow-md"
    >
      {/* Banner */}
      <div className="relative aspect-video w-full overflow-hidden bg-primary/10">
        {store.banner?.url && !bannerError ? (
          <img
            src={store.banner.url}
            alt={store.name}
            onError={() => setBannerError(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiHome size={32} className="text-text/20" />
          </div>
        )}

        {store.isFeatured && (
          <span className="absolute left-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            Featured
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col px-3 py-3">
        <div className="flex items-center gap-2.5">
          {/* Logo */}
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-primary/10">
            {store.logo?.url && !logoError ? (
              <img
                src={store.logo.url}
                alt={`${store.name} logo`}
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
              {store.name}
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

        {store.description && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
            {store.description}
          </p>
        )}
      </div>
    </Link>
  );
}
