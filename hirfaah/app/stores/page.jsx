import Link from "next/link";
import { FiHome, FiMapPin, FiStar } from "react-icons/fi";
import { getApprovedStores } from "@/lib/api/stores";

export const metadata = {
  title: "Stores — Hirfaah",
  description: "Browse approved handmade storefronts from artisans across Egypt.",
};

export default async function StoresPage() {
  let stores = [];
  let fetchError = false;

  try {
    const data = await getApprovedStores({ cache: "no-store" });
    stores = data?.stores || [];
  } catch {
    fetchError = true;
  }

  return (
    <main className="min-h-screen bg-bg">
      {/* Hero */}
      <section className="border-b border-border bg-white px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-semibold text-text">Browse Stores</h1>
          <p className="mt-2 text-sm text-muted">
            Discover authentic handmade storefronts from artisans across Egypt.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        {fetchError ? (
          <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Failed to load stores. Please try again later.
          </div>
        ) : stores.length === 0 ? (
          <div className="flex flex-col items-center gap-4 border border-border bg-white px-4 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center bg-primary/10">
              <FiHome size={28} className="text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-text">No stores yet</h2>
              <p className="mt-1 text-sm text-muted">
                Check back soon — artisans are joining every day.
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-muted">
              {stores.length} {stores.length === 1 ? "store" : "stores"} available
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {stores.map((store) => (
                <StoreCard key={store._id} store={store} />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function StoreCard({ store }) {
  const city = store.address?.city;
  const country = store.address?.country || "Egypt";
  const location = city ? `${city}, ${country}` : country;

  return (
    <Link
      href={`/stores/${store.slug}`}
      className="group flex flex-col overflow-hidden border border-border bg-white transition hover:border-primary"
    >
      {/* Banner */}
      <div className="relative h-36 w-full overflow-hidden bg-primary/10">
        {store.banner?.url ? (
          <img
            src={store.banner.url}
            alt={store.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiHome size={32} className="text-text/30" />
          </div>
        )}

        {/* Featured badge */}
        {store.isFeatured && (
          <span className="absolute left-3 top-3 bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            Featured
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-3">
          {/* Logo */}
          <div className="h-10 w-10 shrink-0 overflow-hidden border border-border bg-primary/10">
            {store.logo?.url ? (
              <img
                src={store.logo.url}
                alt={`${store.name} logo`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <FiHome size={16} className="text-text/40" />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-text group-hover:text-primary transition-colors">
              {store.name}
            </h3>
            <p className="flex items-center gap-1 text-xs text-muted">
              <FiMapPin size={10} className="shrink-0" />
              {location}
            </p>
          </div>
        </div>

        {store.description && (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">
            {store.description}
          </p>
        )}

        {/* Rating */}
        {store.totalReviews > 0 && (
          <div className="mt-auto flex items-center gap-1 pt-3 text-xs text-muted">
            <FiStar size={12} className="fill-primary text-primary" />
            <span className="font-medium text-text">{store.averageRating.toFixed(1)}</span>
            <span>({store.totalReviews})</span>
          </div>
        )}
      </div>
    </Link>
  );
}
