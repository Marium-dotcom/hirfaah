import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { getTranslations } from "next-intl/server";
import { getProducts } from "@/lib/api/products";
import ProductCard from "@/components/products/ProductCard";

export default async function FeaturedProducts() {
  const t = await getTranslations("featuredProducts");

  let products = [];

  try {
    const data = await getProducts({ featured: "true", limit: 8 });
    products = data?.products || [];
  } catch {
    return null;
  }

  if (products.length === 0) return null;

  return (
    <section className="bg-bg py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
            <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
          </div>
          <Link
            href="/categories"
            className="flex items-center gap-1 text-sm font-medium text-primary transition hover:opacity-80"
          >
            {t("cta")}
            <FiArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
