"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiHome } from "react-icons/fi";
import { getApprovedStores } from "@/lib/api/stores";

export default function FeaturedStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const data = await getApprovedStores();

        setStores(data.stores || []);
      } catch (err) {
        setError(err.message || "Something went wrong while fetching stores");
      } finally {
        setLoading(false);
      }
    };

    fetchStores();
  }, []);

  if (loading) {
    return (
      <section className="bg-bg py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-text">Our sellers</h2>
            <p className="mt-2 text-sm text-muted">Loading stores...</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="overflow-hidden border border-border bg-white">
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
          <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        </div>
      </section>
    );
  }

  if (stores.length === 0) {
    return null;
  }

  return (
    <section className="bg-bg py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-text">Our sellers</h2>
          <p className="mt-2 text-sm text-muted">
            Discover authentic handmade storefronts from artisans across Egypt.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stores.map((store) => (
            <StoreCard key={store._id} store={store} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StoreCard({ store }) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/stores/${store.slug}`}
      className="group overflow-hidden border border-border bg-white transition hover:border-primary"
    >
      <div className="relative h-32 w-full overflow-hidden bg-primary/10">
        {store.banner?.url && !imgError ? (
          <img
            src={store.banner.url}
            alt={store.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiHome size={28} className="text-text" />
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="truncate text-base font-semibold text-text">
          {store.name}
        </h3>
        <p className="mt-1 truncate text-sm text-muted">
          {store.address?.city || "Egypt"}
        </p>
      </div>
    </Link>
  );
}
