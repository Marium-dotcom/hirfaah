import Link from "next/link";
import { FiFacebook, FiGlobe, FiHome, FiInstagram, FiMapPin, FiPhone, FiShoppingBag, FiTwitter } from "react-icons/fi";
import { getStoreBySlug } from "@/lib/api/stores";
import { getProducts } from "@/lib/api/products";

export default async function StoreDetailsPage({ params }) {
  const { slug } = await params;
  const store = await getStoreBySlug(slug, { cache: "no-store" });

  if (!store) {
    return (
      <main className="min-h-screen bg-bg px-4 py-10">
        <div className="mx-auto max-w-5xl border border-border bg-white p-6">
          <h1 className="text-2xl font-semibold text-text">Store not found</h1>
          <p className="mt-2 text-sm text-muted">
            The store you are looking for does not exist.
          </p>
        </div>
      </main>
    );
  }

  const address = store.address || {};
  const addressLine = [address.street, address.area, address.city, address.country]
    .filter(Boolean)
    .join(", ");

  const socialLinks = [
    { key: "facebook", icon: FiFacebook, href: store.socialLinks?.facebook },
    { key: "instagram", icon: FiInstagram, href: store.socialLinks?.instagram },
    { key: "twitter", icon: FiTwitter, href: store.socialLinks?.twitter },
    { key: "website", icon: FiGlobe, href: store.socialLinks?.website },
  ].filter((link) => link.href);

  const productsData = await getProducts(
    { store: store._id },
    { cache: "no-store" }
  ).catch(() => null);
  const products = productsData?.products || [];

  return (
    <main className="min-h-screen bg-bg px-4 py-10">
      <div className="mx-auto max-w-5xl overflow-hidden border border-border bg-white">
        <div className="relative h-56 w-full overflow-hidden bg-primary/10">
          {store.banner?.url ? (
            <img
              src={store.banner.url}
              alt={store.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <FiHome size={40} className="text-text" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start">
          <div className="-mt-16 h-24 w-24 shrink-0 overflow-hidden border-4 border-white bg-primary/10 sm:-mt-20 sm:h-28 sm:w-28">
            {store.logo?.url ? (
              <img
                src={store.logo.url}
                alt={`${store.name} logo`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <FiHome size={28} className="text-text" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-semibold text-text">{store.name}</h1>

            {store.owner?.name && (
              <p className="mt-1 text-sm text-muted">By {store.owner.name}</p>
            )}

            {store.description && (
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {store.description}
              </p>
            )}

            <div className="mt-6 space-y-2 text-sm text-muted">
              {addressLine && (
                <p className="flex items-center gap-2">
                  <FiMapPin size={16} className="shrink-0 text-secondary" />
                  {addressLine}
                </p>
              )}

              {store.contactPhone && (
                <p className="flex items-center gap-2">
                  <FiPhone size={16} className="shrink-0 text-secondary" />
                  {store.contactPhone}
                </p>
              )}
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-6 flex items-center gap-3">
                {socialLinks.map(({ key, icon: Icon, href }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center border border-border text-text transition hover:border-primary"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {(store.policies?.returnPolicy ||
          store.policies?.shippingPolicy ||
          store.policies?.warrantyPolicy) && (
          <div className="grid grid-cols-1 gap-4 border-t border-border p-6 sm:grid-cols-3">
            {store.policies?.shippingPolicy && (
              <div>
                <h3 className="text-sm font-semibold text-text">Shipping</h3>
                <p className="mt-1 text-sm text-muted">
                  {store.policies.shippingPolicy}
                </p>
              </div>
            )}

            {store.policies?.returnPolicy && (
              <div>
                <h3 className="text-sm font-semibold text-text">Returns</h3>
                <p className="mt-1 text-sm text-muted">
                  {store.policies.returnPolicy}
                </p>
              </div>
            )}

            {store.policies?.warrantyPolicy && (
              <div>
                <h3 className="text-sm font-semibold text-text">Warranty</h3>
                <p className="mt-1 text-sm text-muted">
                  {store.policies.warrantyPolicy}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mx-auto mt-10 max-w-5xl">
        <h2 className="text-2xl font-semibold text-text">Products</h2>
        <p className="mt-2 text-sm text-muted">
          Handmade pieces from {store.name}.
        </p>

        {products.length === 0 ? (
          <div className="mt-6 border border-border bg-white px-4 py-6 text-sm text-muted">
            This store has no products yet.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function ProductCard({ product }) {
  const image = product.images?.[0]?.url;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group overflow-hidden border border-border bg-white transition hover:border-primary"
    >
      <div className="relative h-44 w-full overflow-hidden bg-primary/10">
        {image ? (
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FiShoppingBag size={28} className="text-text" />
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="truncate text-base font-semibold text-text">
          {product.name}
        </h3>
        <p className="mt-1 text-sm font-medium text-secondary">
          {product.price} EGP
        </p>
      </div>
    </Link>
  );
}
