import { FiFacebook, FiGlobe, FiHome, FiInstagram, FiMapPin, FiPhone, FiTruck, FiTwitter } from "react-icons/fi";
import { getLocale, getTranslations } from "next-intl/server";
import { getStoreBySlug } from "@/lib/api/stores";
import { getProducts } from "@/lib/api/products";
import ProductCard from "@/components/products/ProductCard";
import { loc } from "@/lib/i18n";

export default async function StoreDetailsPage({ params }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = await getTranslations("storeDetails");
  const store = await getStoreBySlug(slug, { cache: "no-store" });

  if (!store) {
    return (
      <main className="min-h-screen bg-bg px-4 py-10">
        <div className="mx-auto max-w-5xl border border-border bg-white p-6">
          <h1 className="text-2xl font-semibold text-text">{t("notFound.title")}</h1>
          <p className="mt-2 text-sm text-muted">
            {t("notFound.description")}
          </p>
        </div>
      </main>
    );
  }

  const storeName = loc(store, "name", locale);
  const storeDescription = loc(store, "description", locale);
  const address = store.address || {};
  const country =
    address.country === "Egypt" ? t("address.egypt") : address.country;
  const addressLine = [address.street, address.area, address.city, country]
    .filter(Boolean)
    .join(locale === "ar" ? "، " : ", ");

  const policies = store.policies || {};
  const shippingPolicy = loc(policies, "shippingPolicy", locale);
  const returnPolicy = loc(policies, "returnPolicy", locale);
  const warrantyPolicy = loc(policies, "warrantyPolicy", locale);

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
              alt={storeName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <FiHome size={40} className="text-text" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start">
          <div className="h-24 w-24 shrink-0 overflow-hidden border border-border bg-primary/10 sm:h-28 sm:w-28">
            {store.logo?.url ? (
              <img
                src={store.logo.url}
                alt={t("logoAlt", { storeName })}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <FiHome size={28} className="text-text" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-semibold text-text">{storeName}</h1>

            {store.owner?.name && (
              <p className="mt-1 text-sm text-muted">
                {t("byOwner", { ownerName: store.owner.name })}
              </p>
            )}

            {storeDescription && (
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {storeDescription}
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

              <p className="flex items-center gap-2">
                <FiTruck size={16} className="shrink-0 text-secondary" />
                {store.shippingPrice
                  ? t("shipping.price", { price: store.shippingPrice })
                  : t("shipping.free")}
              </p>
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-6 flex items-center gap-3">
                {socialLinks.map(({ key, icon: Icon, href }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t(`social.${key}`)}
                    className="flex h-9 w-9 items-center justify-center border border-border text-text transition hover:border-primary"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {(returnPolicy || shippingPolicy || warrantyPolicy) && (
          <div className="grid grid-cols-1 gap-4 border-t border-border p-6 sm:grid-cols-3">
            {shippingPolicy && (
              <div>
                <h3 className="text-sm font-semibold text-text">
                  {t("policies.shipping")}
                </h3>
                <p className="mt-1 text-sm text-muted">{shippingPolicy}</p>
              </div>
            )}

            {returnPolicy && (
              <div>
                <h3 className="text-sm font-semibold text-text">
                  {t("policies.returns")}
                </h3>
                <p className="mt-1 text-sm text-muted">{returnPolicy}</p>
              </div>
            )}

            {warrantyPolicy && (
              <div>
                <h3 className="text-sm font-semibold text-text">
                  {t("policies.warranty")}
                </h3>
                <p className="mt-1 text-sm text-muted">{warrantyPolicy}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mx-auto mt-10 max-w-5xl">
        <h2 className="text-2xl font-semibold text-text">{t("products.title")}</h2>
        <p className="mt-2 text-sm text-muted">
          {t("products.subtitle", { storeName })}
        </p>

        {products.length === 0 ? (
          <div className="mt-6 border border-border bg-white px-4 py-6 text-sm text-muted">
            {t("products.empty")}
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
