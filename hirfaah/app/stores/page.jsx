import { FiHome } from "react-icons/fi";
import { getApprovedStores } from "@/lib/api/stores";
import StoreCard from "@/components/shared/StoreCard";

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

