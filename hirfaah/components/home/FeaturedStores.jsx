import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { getTranslations } from "next-intl/server";
import { getFeaturedStores } from "@/lib/api/stores";
import StoreCard from "@/components/shared/StoreCard";

export default async function FeaturedStores() {
  const t = await getTranslations("featuredStores");

  let stores = [];

  try {
    const data = await getFeaturedStores();
    stores = data?.stores || [];
  } catch {
    return null;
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
